import $ from "jquery";
import hljs from "./highlight.ts";
import { DEFAULT_APIFY_URL, FAMILIES, buildIndex, familyUrl, findProperty, propertyNames, toCodeText, type PropertyIndex } from "./polyglot.ts";

$(() => {
  // The page can point at another APIfy server (or the local mock) with data-apify-url.
  const apifyUrl = document.body.dataset.apifyUrl || DEFAULT_APIFY_URL;
  let languageProperties: PropertyIndex = {};

  // The APIfy API answers over JSONP. jQuery 4 no longer turns `callback=?` into JSONP
  // by itself, so ask for it explicitly.
  const requests = FAMILIES.map((family) =>
    $.ajax({ url: familyUrl(apifyUrl, family), dataType: "jsonp", jsonp: "callback", timeout: 15000 }),
  );

  $.when(...requests)
    .done((...responses: unknown[][]) => {
      // With several requests, each response is [data, status, jqXHR].
      languageProperties = buildIndex(responses.map((response) => response[0]));
      bindSearch();
      bindLanguages();
    })
    .fail(() => {
      $("#status").text(`Couldn't load the code examples from APIfy (${apifyUrl}).`);
    });

  function bindSearch(): void {
    // Suggest properties as the user types (replaces the Bootstrap 2 typeahead plugin).
    $("#properties")
      .empty()
      .append(propertyNames(languageProperties).map((name) => $("<option>").attr("value", name)));
    $("#property").on("input change", function () {
      const property = findProperty(languageProperties, String($(this).val() ?? ""));
      if (property) showProperty(property);
    });
  }

  function showProperty(property: string): void {
    $(".kode").hide();
    $(".language").removeClass("active").addClass("disabled").attr("aria-disabled", "true");
    for (const [lang, code] of Object.entries(languageProperties[property] ?? {})) {
      $(`.language[data-lang="${lang}"]`).removeClass("disabled").addClass("active").removeAttr("aria-disabled");
      const kode = $(`.kode-${lang}`);
      kode.find("code").each((_, element) => highlight(element, toCodeText(code) || "-"));
      kode.show();
    }
  }

  function bindLanguages(): void {
    $(".language").on("click", function (event) {
      event.preventDefault();
      if ($(this).hasClass("disabled")) return;
      $(this).toggleClass("active");
      const lang = String($(this).data("lang"));
      $(`.kode-${lang}`).toggle($(this).hasClass("active"));
    });
  }

  function highlight(element: HTMLElement, code: string): void {
    element.textContent = code;
    delete element.dataset.highlighted;
    hljs.highlightElement(element);
  }
});
