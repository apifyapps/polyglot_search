import $ from "jquery";
import hljs from "./highlight.ts";
import { DEFAULT_APIFY_URL, FAMILIES, buildIndex, codeText, familyUrl, type PropertyIndex } from "./polyglot.ts";

let languageProperties: PropertyIndex = {};

$(() => {
  // The page can point at another APIfy server (or the local mock) with data-apify-url.
  const apifyUrl = document.body.dataset.apifyUrl || DEFAULT_APIFY_URL;

  // The APIfy API answers over JSONP. jQuery 4 no longer turns `callback=?` into JSONP
  // by itself, so ask for it explicitly.
  const requests = FAMILIES.map((family) => $.ajax({ url: familyUrl(apifyUrl, family), dataType: "jsonp", jsonp: "callback" }));

  $.when(...requests).done((...responses: [string, ...unknown[]][]) => {
    // With several requests, each response is [data, status, jqXHR].
    languageProperties = buildIndex(responses.map((response) => response[0]));
    bindAutocomplete();
    bindLanguages();
  });

  function bindAutocomplete(): void {
    // Bootstrap 5 has no typeahead, so a <datalist> lists the properties, and picking one
    // (its exact name) shows it, as the typeahead's onselect did.
    $("#properties")
      .empty()
      .append(Object.keys(languageProperties).map((property) => $("<option>").attr("value", property)));
    $("#property").on("input change", function () {
      const property = String($(this).val() ?? "");
      if (Object.hasOwn(languageProperties, property)) {
        showProperty(property);
      }
    });
  }

  function showProperty(property: string): void {
    $(".kode").hide();
    $(".language").removeClass("active").addClass("disabled");
    const propertyCode = languageProperties[property];
    const propertyLanguages = Object.keys(propertyCode);
    for (let i = 0; i < propertyLanguages.length; i++) {
      const lang = propertyLanguages[i];
      const code = propertyCode[lang] || "-";
      $(`.language[data-lang="${lang}"]`).removeClass("disabled").addClass("active");
      $(`.kode-${lang}`).find("code").html(code);
      $(`.kode-${lang}`).show();
    }
    highlightCode();
  }

  function bindLanguages(): void {
    $(".language").on("click", function () {
      if (!$(this).hasClass("disabled")) {
        $(this).toggleClass("active");
        const lang = $(this).attr("data-lang");
        if ($(this).hasClass("active")) {
          $(`.kode-${lang}`).show();
        } else {
          $(`.kode-${lang}`).hide();
        }
      }
    });
  }

  function highlightCode(): void {
    $("pre code").each((_, element) => {
      // highlight.js 11 highlights textContent, so turn <br> into newlines first.
      element.textContent = codeText(element);
      delete element.dataset.highlighted;
      hljs.highlightElement(element);
    });
  }
});
