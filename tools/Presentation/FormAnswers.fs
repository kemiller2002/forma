/// Whether an answer can be given, told apart, and shown to be wrong: rules over a form's questions, the events
/// that carry its answers, and its error messages and their summary (attack round of 2026-12-27).
/// A page written by hand may have reasons a rule cannot see, so there most of these warn; a strict page,
/// built only from compositions, has none.
module Forma.Presentation.FormAnswers

open System.Linq
open Forma.Presentation.Html
open Forma.Presentation.Diagnostics

type private Judge = { Segment: Element -> string; Strict: bool }

let private obligations = "forma/accessibility-obligations"
let private graded (judge: Judge) = if judge.Strict then Error else Warning
let private report (judge: Judge) id severity contract (el: Element) message fix = finding id severity el.Origin (judge.Segment el) contract message fix

let private kind (el: Element) = (attr "type" el |> Option.defaultValue "").ToLowerInvariant()
let private isTick (el: Element) = el.Tag = "input" && (kind el = "checkbox" || kind el = "radio")
let private isRadio (el: Element) = el.Tag = "input" && kind el = "radio"
/// What a person fills in. A hidden field and a button are not answers.
let private isControl (el: Element) =
    el.Tag = "select" || el.Tag = "textarea" || (el.Tag = "input" && not (List.contains (kind el) [ "hidden"; "submit"; "button"; "reset"; "image" ]))
let private isGroup (el: Element) = attr "role" el = Some "radiogroup" || (el.Tag = "fieldset" && List.contains "forma-choice-group" (classes el))
/// A field or a group of choices: the part of a form a message belongs to.
let private isQuestion (el: Element) = classes el |> List.exists (fun c -> c = "forma-field" || c = "forma-choice-group")
let private isMessage (el: Element) = List.contains "forma-validation-message" (classes el)
let private quoted (values: string list) = values |> List.map (sprintf "'%s'") |> String.concat ", "
let private repeated key items = items |> List.groupBy key |> List.filter (fun (_, same) -> List.length same > 1)

/// The same, for parts that each stand somewhere in conditionals: only parts that are on the page together count.
/// A part is there with those of its own conditional and of every one around it.
let private together (key: (string list * 'part) -> 'key) (items: (string list * 'part) list) =
    let within (outer: string list) (inner: string list) = List.length outer <= List.length inner && List.truncate outer.Length inner = outer
    items
    |> List.groupBy key
    |> List.collect (fun (shared, same) ->
        let places = same |> List.map fst |> List.distinct
        places
        |> List.filter (fun place -> not (places |> List.exists (fun other -> other <> place && within place other)))
        |> List.map (fun place -> shared, same |> List.filter (fun (where, _) -> within where place)))
    |> List.filter (fun (_, present) -> present.Length > 1)

/// What is on the page once, with the states of the conditionals each part stands in, outermost first. A row of a
/// list is left out: Limen sends its key with every event. Parts of conditionals on different states are not
/// compared: they may never be shown together. Two conditionals on one state are shown together.
let rec private settled (where: string list) (el: Element) : (string list * Element) list =
    childElements el
    |> List.indexed
    |> List.collect (fun (index, child) ->
        if has "data-each" child || has "data-key" child then []
        else
            let inside = if child.Tag = "template" then where @ [ attr "data-if" child |> Option.defaultValue (string index) ] else where
            (inside, child) :: settled inside child)

/// Each box and radio with the question it answers: the nearest radiogroup, else the innermost group. A
/// radiogroup divided into smaller groups ("Popular", "Other") is one question.
let rec private owned (owner: Element option) (el: Element) : (Element * Element option) list =
    childElements el
    |> List.collect (fun child ->
        let whole (e: Element) = attr "role" e = Some "radiogroup"
        let owner = if whole child || (isGroup child && not (owner |> Option.exists whole)) then Some child else owner
        (if isTick child then [ child, owner ] else []) @ owned owner child)

/// The questions of a form that are asked in a group, each with the conditional it stands in and its choices.
let private questionGroups (form: Element) =
    let choices = owned None form |> List.choose (fun (tick, owner) -> owner |> Option.map (fun o -> o, tick)) |> List.toSeq |> fun pairs -> pairs.ToLookup(fst, snd, HashIdentity.Reference)
    settled [] form |> List.filter (snd >> isGroup) |> List.map (fun (where, group) -> where, group, List.ofSeq choices.[group]) |> List.filter (fun (_, _, inside) -> not inside.IsEmpty)

/// FORMA-P029, across groups. A browser lets one radio of each name in a form be chosen, so a name used by two
/// questions makes the second answer clear the first. And of two radios marked as chosen, the last one is.
let private answers (judge: Judge) (all: Element list) =
    let refuse = report judge "FORMA-P029" Error obligations
    let groups = all |> List.filter (fun e -> isGroup e && not (descendants e |> List.exists isGroup))
    let shared =
        all
        |> List.filter (fun e -> e.Tag = "form")
        |> List.collect (fun form ->
            questionGroups form
            |> List.collect (fun (where, group, inside) -> inside |> List.filter (fun r -> isRadio r && not (has "data-bind-name" r)) |> List.choose (attr "name") |> List.distinct |> List.map (fun name -> where, (name, group)))
            |> together (snd >> fst)
            |> List.map (fun (name, uses) ->
                refuse (snd (snd uses.[1])) (sprintf "Two questions of this form name their radios '%s', so answering one clears the other." name) "Give each question's radios a name of their own."))
    let chosen =
        groups
        |> List.collect (fun group -> descendants group |> List.filter (fun r -> isRadio r && has "checked" r) |> repeated (attr "name") |> List.map (fun (_, both) -> both.[1]))
        |> List.map (fun radio -> refuse radio "Two radios of one question are marked as chosen; a browser keeps only the last." "Mark one, or none.")
    shared @ chosen

/// FORMA-P039. Limen identifies an answer by its event and its value: it does not send the control's name. Two
/// controls that send the same are one control to the engine, and the later answer replaces the earlier.
let private events (judge: Judge) (all: Element list) =
    let refuse = report judge "FORMA-P039" (graded judge) "limen/bindings#form"
    let ofForm (form: Element) =
        let own = attr "data-event" form
        let within = settled [] form
        let heard = within |> List.filter (fun (_, e) -> isControl e && has "data-event" e)
        let submitsAlone = heard |> List.map snd |> List.filter (fun c -> attr "data-event" c = own) |> List.map (fun c -> refuse c (sprintf "This control sends '%s', the form's own event, so a change to it reaches the engine as if the form had been sent." (Option.defaultValue "" own)) "Give the control an event of its own.")
        let told =
            heard
            |> together (snd >> attr "data-event")
            |> List.collect (fun (event, same) ->
                let controls = same |> List.map snd
                let event = Option.defaultValue "" event
                if controls |> List.exists (isTick >> not) then
                    [ refuse controls.[1] (sprintf "%d controls of this form send '%s', and nothing else says which one was filled in." controls.Length event) "Give each control an event of its own." ]
                else
                    controls
                    |> List.filter (has "data-bind-value" >> not)
                    |> repeated (attr "value" >> Option.defaultValue "on")
                    |> List.map (fun (value, both) -> refuse both.[1] (sprintf "%d choices send '%s' with the value '%s', so they are one choice to the engine." both.Length event value) "Give each choice its own value, or its own event."))
        // Limen also sends the values ticked under one name (`values`), and a plain submission sends nothing else.
        let alike =
            within
            |> List.filter (fun (_, c) -> c.Tag = "input" && kind c = "checkbox" && has "name" c && not (has "data-bind-value" c || has "data-bind-name" c))
            |> together (fun (_, c) -> attr "name" c, attr "value" c |> Option.defaultValue "on")
            |> List.filter (fun (_, same) -> same |> List.map (snd >> attr "data-event") |> List.distinct |> List.length > 1)
            |> List.map (fun ((name, value), same) -> refuse (snd same.[1]) (sprintf "Two boxes named '%s' have the value '%s', so what was ticked cannot be told from the answer." (Option.defaultValue "" name) value) "Give each box its own value.")
        // One name, or one event, in two groups of choices: the engine hears both questions as one.
        let mixed =
            let grouped = questionGroups form
            // A box or radio outside every group is a question of its own. By hand, boxes may be grouped in a
            // way this cannot see, so there only a group's own name is compared. Boxes that stand alone may share an
            // event: their values tell them apart, or the rule above refuses them.
            let inGroups = System.Collections.Generic.HashSet(owned None form |> List.filter (snd >> Option.isSome) |> List.map fst, HashIdentity.Reference)
            let alone = within |> List.filter (fun (_, c) -> isTick c && not (inGroups.Contains c)) |> List.map (fun (where, c) -> where, c, [ c ])
            let uses (compared: Element list -> bool) (pick: Element -> string option) (wanted: Element -> bool) =
                grouped @ alone
                |> List.collect (fun (where, question, inside) -> inside |> List.filter (fun c -> wanted c && not (has "data-key" c)) |> List.choose pick |> List.distinct |> List.map (fun used -> where, (used, question)))
                |> together (snd >> fst)
                |> List.filter (snd >> List.map (snd >> snd) >> compared)
                |> List.map (fun (used, both) -> used, snd (snd both.[1]))
            (uses (fun both -> judge.Strict || List.exists isGroup both) (attr "name") (fun c -> isTick c && not (isRadio c) && not (has "data-bind-name" c))
             |> List.map (fun (name, group) -> refuse group (sprintf "Two questions of this form name their boxes '%s', so what was ticked in one is sent as ticked in the other." name) "Give each question's boxes a name of their own."))
            @ (uses (List.exists isGroup) (attr "data-event") isTick
               |> List.map (fun (event, group) -> refuse group (sprintf "Two questions of this form send '%s', so an answer to one is heard as an answer to the other." event) "Give each question an event of its own."))
        // Radios with no value may each be an event of their own; with a value, the event names the question.
        let changed =
            within
            |> List.map snd
            |> List.filter isGroup
            |> List.collect (fun group ->
                descendants group |> List.filter (fun r -> isRadio r && has "data-event" r && has "value" r) |> repeated (attr "name")
                |> List.map (snd >> List.choose (attr "data-event") >> List.distinct)
                |> List.filter (fun sent -> sent.Length > 1)
                |> List.map (fun sent -> refuse group (sprintf "The radios of one question send different events (%s), so the engine hears its answers as answers to different questions." (quoted sent)) "Give every radio of the question the same event."))
        // A button that closes a dialog, or belongs to another form, does not send this one.
        let submits =
            within
            |> List.filter (fun (_, b) -> not (has "data-event" b || has "form" b || (attr "formmethod" b |> Option.exists (fun m -> m.ToLowerInvariant() = "dialog"))) && ((b.Tag = "button" && List.contains (kind b) [ ""; "submit" ]) || (b.Tag = "input" && kind b = "submit")))
            |> together (snd >> attr "name" >> Option.defaultValue "")
            |> List.map (fun (_, both) -> refuse (snd both.[1]) "Two buttons submit this form and nothing says which was pressed." "Give each a name; Limen sends the name of the button that was pressed.")
        submitsAlone @ told @ alike @ mixed @ changed @ submits
    all |> List.filter (fun e -> e.Tag = "form" && has "data-event" e) |> List.collect ofForm

/// FORMA-P039 for a select's choices, and FORMA-P052: a question that cannot be answered as it is asked.
let private questions (judge: Judge) (all: Element list) =
    let warn id = report judge id (graded judge) obligations
    let choice (el: Element) =
        let options = descendants el |> List.filter (fun o -> o.Tag = "option" && not (has "data-bind-value" o))
        // An option with no value has its text, as a browser reads it: white space at the ends gone, a run of it one space.
        let value (o: Element) = attr "value" o |> Option.map decoded |> Option.defaultWith (fun () -> (textOf (Element o)).Split([| ' '; '\t'; '\n'; '\r'; '\012' |], System.StringSplitOptions.RemoveEmptyEntries) |> String.concat " ")
        let listed = descendants el |> List.exists (fun d -> d.Tag = "template")
        let several = has "multiple" el
        // Outside a strict page a script may fill it.
        [ if judge.Strict && options.IsEmpty && not listed then warn "FORMA-P052" el "This select has nothing to choose from." "Give it its options."
          if not listed then
              for value, both in options |> repeated value do
                  warn "FORMA-P039" both.[1] (sprintf "%d options of this select have the value '%s', so they are one choice to the application." both.Length value) "Give each option its own value."
          if has "required" el && not listed && not options.IsEmpty && options |> List.forall (fun o -> value o = "") then
              warn "FORMA-P052" el "This select is required and every option is empty, so the form can never be sent." "Give it an option with a value."
          if not several && (options |> List.filter (has "selected")).Length > 1 then warn "FORMA-P052" el "Two options are marked as selected; a browser keeps only the last." "Mark one, or none."
          // HTML's placeholder label option: the first, with an empty value. Without it a browser selects the
          // first option itself, so the select is never empty and `required` never holds anyone up. A value the
          // application projects can still leave it empty.
          match childElements el |> List.tryHead with
          | Some first when has "required" el && not several && not listed && not (has "size" el) && not (has "data-bind-value" el) && not (first.Tag = "option" && value first = "") ->
              warn "FORMA-P052" el "This select is required, but its first option has a value, so a browser counts that as the answer and nobody is asked to choose." "Begin with an option whose value is empty, or leave out `required`."
          | _ -> () ]
    (all |> List.filter (fun e -> e.Tag = "select") |> List.collect choice)
    @ (all
       |> List.filter (fun e -> isGroup e && not (descendants e |> List.exists (fun d -> isControl d || d.Tag = "template" && has "data-each" d)))
       |> List.map (fun e -> warn "FORMA-P052" e "This group has no choices." "Give it its choices."))

let rec private says (node: Node) : bool =
    match node with
    | Text t -> visible (decoded t) <> ""
    | Element e when attr "aria-hidden" e = Some "true" -> false
    | Element e -> has "data-text" e || (e.Tag = "img" && attr "alt" e |> Option.exists (fun alt -> alt.Trim() <> "")) || e.Children |> List.exists says
    | _ -> false

let private constraints = [ "required"; "pattern"; "min"; "max"; "step"; "minlength"; "maxlength" ]
let private judgedTypes = [ "email"; "url"; "number"; "date"; "time"; "month"; "week"; "datetime-local" ]
let private canBeInvalid (el: Element) = constraints |> List.exists (fun c -> has c el || has ("data-bind-" + c) el) || (el.Tag = "input" && List.contains (kind el) judgedTypes)

/// A radio of a question that starts with an answer: it can be changed and never emptied.
let private marked (question: Element) (radio: Element) =
    descendants question |> List.exists (fun r -> isRadio r && has "checked" r && attr "name" r = attr "name" radio)

/// FORMA-P050: a message that never shows, or shows and says nothing.
let private messages (judge: Judge) (all: Element list) =
    let warn = report judge "FORMA-P050" (graded judge) obligations
    [ for el in all do
          // A message with nothing in it at all is a place a script fills; one with only its mark is a mistake.
          if isMessage el && not (childElements el).IsEmpty && not (says (Element el)) then
              warn el "This message has a mark and no words." "Say what is wrong: write the words, or bind them (error-from)."
          if el.Tag = "template" && not (has "data-if" el || has "data-each" el) && descendants el |> List.exists isMessage then
              warn el "Nothing says when this message shows, so it never does." "Name the state that shows it (error-when)."
          elif judge.Strict && el.Tag = "template" && not (has "data-if" el || has "data-each" el) then
              warn el "Nothing says when this part shows, so it never does." "Name the state that shows it."
          // Outside a strict page the application may list its problems as words.
          if List.contains "forma-validation-summary" (classes el) && not (descendants el |> List.exists (fun d -> d.Tag = "a" || (not judge.Strict && d.Tag = "li"))) then
              warn el "This summary links to no field, so it says something is wrong and not what." "Give it an item for each field that can be refused."
          if isQuestion el then
              let whenInvalid = childElements el |> List.filter (classes >> List.contains "forma-validation-message--when-invalid")
              if not whenInvalid.IsEmpty && not (descendants el |> List.exists (fun d -> isControl d && canBeInvalid d && not (isRadio d && marked el d))) then
                  warn whenInvalid.Head "This message shows when the browser finds the field invalid, and it never will: any answer is accepted, or none." "Make the field required, or have the application refuse it (error-when and error-from)." ]

/// FORMA-P050 for the form as a whole, on a strict page: each message has a state of its own, and a form that is
/// over gives way to something.
let private outcomes (judge: Judge) (all: Element list) =
    let warn = report judge "FORMA-P050" (graded judge) obligations
    if not judge.Strict then []
    else
        [ for form in all |> List.filter (fun e -> e.Tag = "form") do
              for state, both in childElements form |> List.filter (fun c -> c.Tag = "template" && has "data-if" c) |> repeated (attr "data-if") do
                  warn both.[1] (sprintf "Two messages of this form show for '%s', so it says two things at once." (Option.defaultValue "" state)) "Give each message a state of its own, or make them one."
              match attr "data-bind-hidden" form with
              | Some over when not (all |> List.exists (fun e -> e.Tag = "template" && attr "data-if" e = Some over && not (childElements e).IsEmpty && not (descendants form |> List.exists (fun d -> obj.ReferenceEquals(d, e))))) ->
                  warn form (sprintf "The form is hidden for '%s' and nothing takes its place." over) "Say what happened and what comes next (a form-confirmation in the confirmation slot)."
              | _ -> () ]

/// Every part that stands in a row of a list: its states and words are fields of the item, not of the page.
let private inRows (all: Element list) =
    let rows = all |> List.filter (fun e -> e.Tag = "template" && has "data-each" e) |> List.collect descendants
    fun (el: Element) -> rows |> List.exists (fun r -> obj.ReferenceEquals(r, el))

/// The states that show a question's own message.
let private refusals (question: Element) =
    childElements question |> List.filter (fun c -> c.Tag = "template" && descendants c |> List.exists isMessage) |> List.choose (attr "data-if")

/// The words of a question's own message, with the state that shows it.
let private wordsOf (question: Element) =
    childElements question
    |> List.filter (fun c -> c.Tag = "template" && descendants c |> List.exists isMessage)
    |> List.collect (fun t -> descendants t |> List.choose (attr "data-text") |> List.map (fun words -> attr "data-if" t, words))

/// Each link of a summary with the state that shows it. The links of a list are the application's.
let rec private links (state: string option) (el: Element) : (string option * Element) list =
    childElements el
    |> List.collect (fun child ->
        if has "data-each" child then []
        else
            let state = if child.Tag = "template" then attr "data-if" child |> Option.orElse state else state
            (if child.Tag = "a" then [ state, child ] else []) @ links state child)

/// FORMA-P051: a summary's link leads to the field it is about.
let private summaries (judge: Judge) (all: Element list) =
    let inRow = inRows all
    let asked = all |> List.filter (fun e -> isQuestion e && not (inRow e))
    // An output is no control, and may still be refused: a total that is too high. A group whose choices the
    // application supplies has no first choice to name. Either can take focus when it says so.
    let leadsTo (el: Element) = isControl el || (has "tabindex" el && (el.Tag = "output" || (isGroup el && descendants el |> List.exists (fun d -> d.Tag = "template" && has "data-each" d))))
    let warn = report judge "FORMA-P051" (graded judge) obligations
    let link (state: string option, a: Element) =
        match attr "href" a with
        | Some href when href.StartsWith "#" && href.Length > 1 ->
            let id = href.Substring 1
            match all |> List.tryFind (fun e -> attr "id" e = Some id) with
            | Some target when judge.Strict && not (leadsTo target) ->
                [ warn a (sprintf "This item leads to '%s', which is not a field, so nothing there can be corrected." id) "Name the field's own control; for a group of choices, its first." ]
            | Some target ->
                // The innermost question that holds the target: a checkbox may be a field inside a group.
                let holds (q: Element) = q :: descendants q |> List.exists (fun d -> attr "id" d = Some id)
                let marks = (asked |> List.filter holds |> List.collect refusals) @ (attr "data-bind-aria-invalid" target |> Option.toList)
                match state with
                | Some state when (judge.Strict || not marks.IsEmpty) && not (List.contains state marks) ->
                    [ warn a (sprintf "This item shows for '%s' and leads to '%s', %s." state id (if marks.IsEmpty then "which never says it was refused" else sprintf "whose own message shows for %s" (quoted (List.distinct marks))))
                          "Give the item the same state as the message of the field it leads to." ]
                | _ ->
                    // The item repeats the field's message; another field's words send a person to mend the wrong thing.
                    let own = asked |> List.filter holds |> List.collect wordsOf |> List.filter (fst >> (=) state) |> List.map snd
                    let said = a :: descendants a |> List.choose (attr "data-text")
                    if judge.Strict && not own.IsEmpty && not said.IsEmpty && not (said |> List.exists (fun words -> List.contains words own)) then
                        [ warn a (sprintf "This item says %s and leads to '%s', whose own message says %s." (quoted said) id (quoted own)) "Give the item the same words as the message of the field it leads to." ]
                    else []
            | None -> []
        | _ -> []
    let summary (el: Element) = List.contains "forma-validation-summary" (classes el)
    // A summary that shows for one field's state is silent when only another is refused; and a refused field
    // with no item leaves it saying that something is wrong and not what.
    let incomplete =
        if not judge.Strict then []
        else
            [ for form in all |> List.filter (fun e -> e.Tag = "form") do
                  let parts = descendants form
                  for shown in parts |> List.filter (fun e -> e.Tag = "template" && has "data-if" e && childElements e |> List.exists summary) do
                      let items = links None shown |> List.filter (snd >> attr "href" >> Option.exists (fun h -> h.StartsWith "#"))
                      let states = links None shown |> List.choose fst |> List.distinct
                      if items.Length > 1 && attr "data-if" shown |> Option.exists (fun s -> List.contains s (childElements shown |> List.collect (links None) |> List.choose fst)) then
                          warn shown (sprintf "This summary shows for '%s', the state of one of its fields, so it stays hidden when only another is refused." (attr "data-if" shown |> Option.defaultValue "")) "Give the summary a state of its own, true when any field is refused."
                      let listed = descendants shown |> List.exists (fun d -> d.Tag = "template" && has "data-each" d)
                      for question in parts |> List.filter (fun q -> isQuestion q && not (inRow q && listed)) do
                          for state in refusals question |> List.filter (fun s -> not (List.contains s states)) do
                              warn question (sprintf "This field can be refused ('%s') and the form's summary has no item for it." state) (if inRow question then "Add a list of items to the summary for the rows' refusals (form-summary-list)." else "Add an item for it to the summary.") ]
    // Two fields that belong together, such as a password and its repeat, may share a state on a page written
    // by hand. In a strict page a state is a field's own, so that a summary can say which one is wrong.
    let shared =
        if not judge.Strict then []
        else
            asked |> List.collect (fun q -> refusals q |> List.map (fun key -> key, q)) |> repeated fst
            |> List.map (fun (key, both) -> warn (snd both.[1]) (sprintf "Two fields show their message for '%s', so refusing one marks the other." key) "Give each field a state of its own; the application may set both.")
    (all |> List.filter (classes >> List.contains "forma-validation-summary") |> List.collect (links None >> List.collect link)) @ incomplete @ shared

/// What Limen asks of a form element when it binds and sends it (kernel/browser-kernel.js, 0.9.1).
let private formParts = set [ "addEventListener"; "getAttribute"; "getAttributeNames"; "hasAttribute"; "matches"; "querySelectorAll"; "querySelector"; "reportValidity"; "isConnected"; "ownerDocument"; "closest"; "attributes"; "children"; "tagName" ]

/// FORMA-P053: a form element answers to the names and ids of its controls before its own parts, so a field
/// named `reportValidity` stops the form from being sent.
let private takenNames (judge: Judge) (all: Element list) =
    [ for form in all |> List.filter (fun e -> e.Tag = "form" && has "data-event" e) do
          for control in descendants form |> List.filter (fun e -> List.contains e.Tag [ "input"; "select"; "textarea"; "button"; "fieldset"; "output" ]) do
              for taken in [ attr "name" control; attr "id" control ] |> List.choose id |> List.filter formParts.Contains |> List.distinct do
                  report judge "FORMA-P053" Error "limen/bindings#form" control (sprintf "A control called '%s' takes the place of the form's own %s, which Limen uses, so the form stops working." taken taken) "Give the control another name." ]

/// FORMA-P052: a strict page's section that asks and says nothing.
let private sections (judge: Judge) (all: Element list) =
    if not judge.Strict then []
    else
        all
        |> List.filter (fun e -> e.Tag = "form")
        |> List.collect (descendants >> List.filter (fun e -> e.Tag = "section" && (childElements e).Length < 2))
        |> List.map (fun e -> report judge "FORMA-P052" Error obligations e "This section of the form has a heading and nothing under it." "Give it its fields, or leave it out.")

/// FORMA-P054: a language written from right to left on a page laid out from left to right.
let private direction (judge: Judge) (all: Element list) =
    let rightToLeft = set [ "ar"; "he"; "fa"; "ur"; "yi"; "ps"; "dv"; "sd"; "ug"; "ckb" ]
    // The direction may stand on the body instead: then only the title, which nobody sees laid out, is without it.
    let directed (e: Element) = has "dir" e || has "data-bind-dir" e
    all
    |> List.filter (fun e -> e.Tag = "html" && not (directed e || childElements e |> List.exists (fun c -> c.Tag = "body" && directed c)))
    |> List.filter (attr "lang" >> Option.exists (fun lang -> let parts = lang.ToLowerInvariant().Split '-' in rightToLeft.Contains parts.[0] && not (Array.contains "latn" parts)))
    |> List.map (fun e -> report judge "FORMA-P054" (graded judge) obligations e (sprintf "The page is in '%s', which is written from right to left, and is laid out from left to right." (attr "lang" e |> Option.defaultValue "")) "Add dir=\"rtl\".")

/// FORMA-P055: a number field keeps digits and drops the rest, so a code that is not a quantity loses its
/// letters, its spaces and its leading zeros.
let private codes (judge: Judge) (all: Element list) =
    let codes = set [ "postal-code"; "tel"; "tel-national"; "cc-number"; "cc-csc"; "one-time-code"; "username"; "street-address"; "address-line1" ]
    all
    |> List.filter (fun e -> e.Tag = "input" && kind e = "number")
    |> List.choose (fun e -> attr "autocomplete" e |> Option.bind (fun a -> a.ToLowerInvariant().Split ' ' |> Array.tryFind codes.Contains) |> Option.map (fun code -> e, code))
    |> List.map (fun (e, code) -> report judge "FORMA-P055" (graded judge) obligations e (sprintf "A number field asks for '%s', which is not a quantity: letters, spaces and leading zeros are lost." code) "Use type=\"text\", with inputmode=\"numeric\" when it is all digits.")

/// FORMA-P056: a file in a form that Limen sends. No File crosses Limen's boundary with an event: the engine hears
/// of a file only through the files capability, which reads inputs named by data-files-input.
let private files (judge: Judge) (all: Element list) =
    let warn = report judge "FORMA-P056" (graded judge) "limen/bindings#form"
    [ for form in all |> List.filter (fun e -> e.Tag = "form" && has "data-event" e) do
          let chosen = settled [] form |> List.filter (fun (_, e) -> e.Tag = "input" && kind e = "file")
          for _, input in chosen do
              if not (has "data-files-input" input) then
                  warn input "A file chosen here never reaches the engine: an event carries the browser's made-up path, not the file." "Name the input with data-files-input and use Limen's files capability (form-files)."
              else
                  if has "data-event" input then
                      warn input (sprintf "This file input also sends '%s', with the browser's made-up path as its value." (attr "data-event" input |> Option.defaultValue "")) "Leave the event out; the files capability reports what was chosen."
                  if judge.Strict && not (has "data-bind-value" input) then
                      warn input "The browser goes on naming a chosen file here, also when the application has refused or removed it." "Bind the input's value to a text that is always empty."
                  if has "required" input && has "data-bind-value" input then
                      warn input "The application empties this input, so a browser finds it unanswered every time and the form can never be sent." "Leave out `required` and let the application answer (app-required)."
          for name, both in chosen |> together (snd >> attr "data-files-input") |> List.filter (fst >> Option.isSome) do
              warn (snd both.[1]) (sprintf "Two file inputs are both called '%s', so what was chosen in one is heard as chosen in the other." (Option.defaultValue "" name)) "Give each input a name of its own." ]

/// FORMA-P052: a limit that a browser ignores.
let private limits (judge: Judge) (all: Element list) =
    [ for control in all |> List.filter (fun e -> (e.Tag = "input" || e.Tag = "textarea") && has "maxlength" e) do
          let limit = attr "maxlength" control |> Option.defaultValue ""
          let refuse message fix = report judge "FORMA-P052" (graded judge) obligations control message fix
          if limit = "" || limit |> Seq.exists (System.Char.IsAsciiDigit >> not) || Seq.forall ((=) '0') limit then
              refuse (sprintf "The limit '%s' is not a whole number above zero, so a browser ignores it or accepts nothing." limit) "Write the most characters the field takes, such as 200."
          elif control.Tag = "input" && not (List.contains (kind control) [ ""; "text"; "search"; "tel"; "url"; "email"; "password" ]) then
              refuse (sprintf "A field of type '%s' has no length, so a browser ignores its limit." (kind control)) "Leave the limit out, or use type=\"text\"." ]

/// FORMA-P057, on a strict page. Limen writes a bound value at every answer of the engine. A field that reports only
/// when it is left is written over with what the engine knew before, under the hands of whoever is typing.
let private overwritten (judge: Judge) (all: Element list) =
    if not judge.Strict then []
    else
        all
        |> List.filter (fun e -> has "data-bind-value" e && has "data-event" e && attr "data-on" e <> Some "input" && (e.Tag = "textarea" || (isControl e && e.Tag = "input" && not (isTick e) && kind e <> "file")))
        |> List.map (fun e -> report judge "FORMA-P057" Error "limen/bindings#form" e "The application writes this field and hears of it only when it is left, so what is being typed can be overwritten." "Report at every key: data-on=\"input\" (on a form-textarea, `live`).")

let findings (segment: Element -> string) (strict: bool) (all: Element list) : Diagnostic list =
    let judge = { Segment = segment; Strict = strict }
    [ answers; events; questions; messages; outcomes; summaries; takenNames; sections; direction; codes; files; limits; overwritten ] |> List.collect (fun rule -> rule judge all)
