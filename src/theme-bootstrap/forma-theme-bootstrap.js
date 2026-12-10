/* Forma theme bootstrap. Opt-in and published beside, not inside, the Forma npm package: docs/THEME-CHOICE.md, DF-FORMA-2026-0004. */
(function (win, doc) {
  "use strict";
  var ATTRIBUTE = "data-forma-theme";
  var root = doc.documentElement;
  var key = root.getAttribute("data-forma-theme-key") || "forma-theme";

  var isChoice = function (value) { return value === "light" || value === "dark" || value === "system"; };
  var choiceOf = function (stored) { return stored === "light" || stored === "dark" ? stored : "system"; };
  var storage = function () { try { return win.localStorage || null; } catch (e) { return null; } };
  var read = function () { try { var s = storage(); return choiceOf(s && s.getItem(key)); } catch (e) { return "system"; } };
  var write = function (choice) {
    try {
      var s = storage();
      if (!s) return false;
      if (choice === "system") s.removeItem(key); else s.setItem(key, choice);
      return true;
    } catch (e) { return false; }
  };
  var apply = function (choice) {
    if (choice === "system") root.removeAttribute(ATTRIBUTE); else root.setAttribute(ATTRIBUTE, choice);
  };

  var controls = function () { return Array.prototype.slice.call(doc.querySelectorAll("[data-forma-theme-choice]")); };
  var fields = function (control) {
    return Array.prototype.slice.call(control.querySelectorAll("select, input[type=radio]")).filter(function (field) {
      return field.tagName === "SELECT" || isChoice(field.value);
    });
  };
  var show = function (choice) {
    controls().forEach(function (control) {
      fields(control).forEach(function (field) {
        if (field.tagName === "SELECT") field.value = choice; else field.checked = field.value === choice;
      });
    });
  };
  var choose = function (choice) { apply(choice); write(choice); show(choice); };
  var sync = function () { var choice = read(); apply(choice); show(choice); };

  var enable = function () {
    show(read());
    controls().forEach(function (control) {
      control.addEventListener("change", function (event) {
        if (isChoice(event.target.value)) choose(event.target.value);
      });
      control.hidden = false;
    });
  };

  apply(read());
  win.addEventListener("storage", function (event) { if (event.key === key || event.key === null) sync(); });
  win.addEventListener("pageshow", function (event) { if (event.persisted) sync(); });
  if (doc.readyState === "loading") doc.addEventListener("DOMContentLoaded", enable); else enable();
})(window, document);
