import accessibleAutocomplete from "accessible-autocomplete";

// Turns a select marked data-module="app-autocomplete" into an autocomplete.
// Without JavaScript the select still works, so the form needs nothing else.
export const enhanceAutocompletes = (root = document) => {
  for (const selectElement of root.querySelectorAll(
    'select[data-module="app-autocomplete"]',
  )) {
    accessibleAutocomplete.enhanceSelectElement({
      selectElement,
      showAllValues: true,
      ...(selectElement.dataset.placeholder && {
        placeholder: selectElement.dataset.placeholder,
      }),
      // Keep a choice made before a refused submit; otherwise start empty.
      ...(!selectElement.value && { defaultValue: "" }),
    });
  }
};
