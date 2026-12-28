/// What a form asks and takes: rules over the whole page about controls, their names, their written values
/// and the events that carry what is typed. Naming a single control is Validate's (FORMA-P021).
module Forma.Presentation.FormRules

open Forma.Presentation.Html
open Forma.Presentation.Diagnostics

// A label names its control with everything in it. A description written inside the label, and also
// named as the description, is read as part of the name and then again as the description: "Region" was
// announced as its label, its description and its value together (found by rendering the sectioned form).
let private described (segment: Element -> string) (all: Element list) =
    all
    |> List.filter (fun e -> e.Tag = "label")
    |> List.collect (fun label ->
        let inside = descendants label
        let ids = inside |> List.choose (attr "id") |> Set.ofList
        inside
        |> List.filter (fun c ->
            List.contains c.Tag [ "input"; "select"; "textarea" ]
            && not ([ "aria-label"; "aria-labelledby" ] |> List.exists (fun n -> attr n c |> Option.exists (fun v -> v.Trim() <> "")))
            && ((attr "aria-describedby" c |> Option.defaultValue "").Split([| ' '; '\t'; '\n' |], System.StringSplitOptions.RemoveEmptyEntries) |> Array.exists ids.Contains
                // A description that nothing refers to is still words inside the label.
                || inside |> List.exists (fun d -> classes d |> List.exists (fun cl -> cl.StartsWith "forma-" && cl.EndsWith "__description"))))
        |> List.map (fun c ->
            finding "FORMA-P027" Error c.Origin (segment c) "forma/accessibility-obligations" (sprintf "<%s> is named by a label that also holds its description, so the description is read as part of its name and then again." c.Tag)
                "Give the label's words an id and name the control with aria-labelledby, as Forma's select, checkbox and switch patterns do."))

// A browser changes a written value that is not in its field type's own format, and says nothing: a
// date not written yyyy-mm-dd and a number with a comma are emptied, and a space or line break at the
// edge of an address is dropped (measured in Chromium, Firefox and WebKit). A password written into
// the page is a secret anyone can read in its source.
let private values (segment: Element -> string) (all: Element list) =
    let isDate (value: string) = fst (System.DateTime.TryParseExact(value, "yyyy-MM-dd", System.Globalization.CultureInfo.InvariantCulture, System.Globalization.DateTimeStyles.None))
    let changed (kind: string) (value: string) : string option =
        let matches (pattern: string) = System.Text.RegularExpressions.Regex.IsMatch(value, pattern)
        match kind with
        | "password" -> Some "is a password written into the page, where anyone who opens its source reads it"
        | "date" when not (matches "^[0-9]{4}-[0-9]{2}-[0-9]{2}$" && isDate value) ->
            Some "is not a date written yyyy-mm-dd, so a browser shows the field empty"
        | "number" when not (matches "^-?([0-9]+|[0-9]*\\.[0-9]+)([eE][-+]?[0-9]+)?$") -> Some "is not a number as a browser reads one (digits, an optional point, no comma, sign or space), so a browser shows the field empty"
        // A month field with no picker (Firefox, Safari) is a text field, and takes the same format.
        | "time" when not (matches "^([01][0-9]|2[0-3]):[0-5][0-9](:[0-5][0-9](\\.[0-9]{1,3})?)?$") -> Some "is not a time written hh:mm, in 24 hours, so a browser shows the field empty"
        | "month" when not (matches "^[0-9]{4}-(0[1-9]|1[0-2])$") -> Some "is not a month written yyyy-mm, so a browser shows the field empty"
        | "datetime-local" when not (matches "^[0-9]{4}-[0-9]{2}-[0-9]{2}[T ]([01][0-9]|2[0-3]):[0-5][0-9](:[0-5][0-9](\\.[0-9]{1,3})?)?$" && isDate (value.Substring(0, 10))) -> Some "is not a date and time written yyyy-mm-ddThh:mm, so a browser shows the field empty"
        | "text" | "search" | "tel" | "url" | "email" when value.Contains '\n' || value.Contains '\r' -> Some "holds a line break, which a browser removes from a one-line field"
        | "url" | "email" when value <> value.Trim() -> Some "begins or ends with a space, which a browser removes"
        | _ -> None
    all
    |> List.filter (fun e -> e.Tag = "input")
    |> List.collect (fun e ->
        match attr "value" e with
        | Some value when value <> "" ->
            changed ((attr "type" e |> Option.defaultValue "text").ToLowerInvariant()) (decoded value)
            |> Option.map (fun why -> finding "FORMA-P028" Error e.Origin (segment e) "forma/accessibility-obligations" (sprintf "The value \"%s\" %s." (if attr "type" e = Some "password" then "…" else value) why) "Write the value in the form its field type takes, or leave it out.")
            |> Option.toList
        | _ -> [])

// Limen does not send a form's fields with its submit event: each control fires its own event, on change
// and again when the form is submitted (kernel 0.9.1, "submit flush"). A named control with no event of
// its own inside a form that has one is typed into and never reaches the engine.
let private unheard (segment: Element -> string) (strict: bool) (all: Element list) =
    all
    |> List.filter (fun e -> e.Tag = "form" && has "data-event" e)
    |> List.collect (fun form ->
        descendants form
        |> List.filter (fun c -> List.contains c.Tag [ "input"; "select"; "textarea" ] && has "name" c && not (has "data-event" c) && not (List.contains (attr "type" c |> Option.defaultValue "") [ "submit"; "reset"; "button"; "image"; "hidden"; "file" ]))
        |> List.map (fun c ->
            finding "FORMA-P038" (if strict then Error else Warning) c.Origin (segment c) "limen/bindings#form"
                (sprintf "<%s name=\"%s\"> is in a form that sends '%s' but has no event of its own, so under Limen what is typed into it never reaches the engine." c.Tag (attr "name" c |> Option.defaultValue "") (attr "data-event" form |> Option.defaultValue ""))
                "Give the control a data-event the view contract declares; Limen fires it on change and again on submit."))

// A browser lets one radio of each name be chosen. A group whose radios differ in name, or have none,
// therefore takes two answers to one question, and nothing on the page says so.
let private twoAnswers (segment: Element -> string) (all: Element list) =
    let isGroup (e: Element) = attr "role" e = Some "radiogroup"
    // A radiogroup inside another, such as a follow-up question, is a question of its own.
    let rec own (group: Element) = childElements group |> List.collect (fun c -> if isGroup c then [] else c :: own c)
    all
    |> List.filter isGroup
    |> List.collect (fun group ->
        let radios = own group |> List.filter (fun c -> c.Tag = "input" && (attr "type" c |> Option.map _.ToLowerInvariant()) = Some "radio" && not (has "data-bind-name" c))
        let names = radios |> List.map (attr "name" >> Option.defaultValue "") |> List.distinct
        if radios.Length < 2 || (names.Length = 1 && names.Head <> "") then []
        else
            [ finding "FORMA-P029" Error group.Origin (segment group) "forma/accessibility-obligations"
                  (sprintf "The radios of one group have different names, or none (%s), so more than one can be chosen." (names |> List.map (sprintf "'%s'") |> String.concat ", "))
                  "Give every radio in the group the same name." ])

/// `segment` names an element in a finding's path; `strict` is whether the policy asks for the strict profile.
let findings (segment: Element -> string) (strict: bool) (all: Element list) : Diagnostic list =
    described segment all @ values segment all @ unheard segment strict all @ twoAnswers segment all
