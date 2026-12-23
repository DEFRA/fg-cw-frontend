# Dynamic Content Components

## Overview

Components to be sent as structured JSON data that gets rendered into GOV.UK-compliant HTML components. Each component follows a consistent pattern with a `component` field specifying the type.

## Component Reference

### 1. Text Component

**Purpose**: Inline text content

```
{
  "component": "text",
  "text": "Some inline text",
  "classes": "govuk-!-font-weight-bold"
}
```

**Parameters**:

- `text` (required): The text content
- `classes` (optional): Additional CSS classes

**Output**: `<span class="classes">text</span>`

---

### 2. Paragraph Component

**Purpose**: Block-level paragraph content

**Parameters**:

- `text` (optional): Simple paragraph text content
- `items` (optional): Array of child components for rich inline content (takes precedence over `text`)
- `classes` (optional): CSS classes (defaults to `govuk-body`)
- `id` (optional): HTML ID attribute

**Simple usage**:

```
{
  "component": "paragraph",
  "text": "This is a simple paragraph with proper semantic markup.",
}
```

**Output**: `<p class="govuk-body">This is a simple paragraph with proper semantic markup.</p>`

**Rich content with child components**:

```
{
  "component": "paragraph",
  "items": [
    { "text": "This paragraph contains " },
    { "text": "bold text", "classes": "govuk-!-font-weight-bold" },
    { "text": ", " },
    { "component": "url", "href": "https://example.com", "text": "a link" },
    { "text": ", and more text." }
  ]
}
```

**Output**: `<p class="govuk-body">This paragraph contains <span class="govuk-!-font-weight-bold">bold text</span>, <a href="https://example.com">a link</a>, and more text.</p>`

**Item Syntax**:

Items in the array can use a simplified syntax:

- **Simple text** (no styling): `{ "text": "plain text" }`
- **Styled text** (with classes/id): `{ "text": "styled text", "classes": "govuk-!-font-weight-bold" }`
- **Other components** (explicit type): `{ "component": "url", "href": "/link", "text": "link text" }`

The `component` property defaults to `"text"` when omitted, making the syntax less verbose for text items.

**Examples**:

Paragraph with bold and italic text:

```
{
  "component": "paragraph",
  "items": [
    { "text": "Important: " },
    { "text": "Your application must be submitted by ", "classes": "govuk-!-font-weight-bold" },
    { "text": "31 December 2024" }
  ]
}
```

Paragraph with inline link:

```
{
  "component": "paragraph",
  "items": [
    { "text": "For more information, visit our " },
    { "component": "url", "href": "/guidance", "text": "guidance page", "classes": "govuk-link" },
    { "text": "." }
  ]
}
```

Paragraph with status inline:

```
{
  "component": "paragraph",
  "items": [
    { "text": "Application status: " },
    { "component": "status", "text": "APPROVED", "theme": "SUCCESS" }
  ]
}
```

**Note**: If both `items` and `text` are provided, `items` takes precedence. If `items` is an empty array, falls back to `text` if provided.

---

### 3. Heading Component

**Purpose**: Section headings (h1-h6)

```
{
  "component": "heading",
  "text": "Land parcel rules checks",
  "level": 2,
  "classes": "govuk-!-margin-top-6",
  "id": "main-heading"
}
```

**Parameters**:

- `text` (required): Heading text
- `level` (optional): Heading level 1-6 (defaults to 1)
- `classes` (optional): Additional CSS classes
- `id` (optional): HTML ID attribute

**Output**: `<h2 class="govuk-heading-l govuk-!-margin-top-6" id="main-heading">text</h2>`

---

### 4. Status Component

**Purpose**: Status tags/badges with standard theme support

```
{
  "component": "status",
  "text": "PENDING_REVIEW",
  "theme": "NOTICE",
  "labelsMap": {
    "PENDING_REVIEW": "Under Review",
    "APPROVED": "Approved"
  }
}
```

**Parameters**:

- `text` (required): Status value
- `theme` (optional): Theme name (see Theme Reference below)
- `themeMap` (optional): Maps status values to semantic themes
- `labelsMap` (optional): Maps status values to display text
- `classesMap` (optional): Not recommended - Maps status values to CSS classes. Creates direct dependency on GOV.UK CSS classes. Use `themeMap` instead.
- `classes` (optional): Additional CSS classes

Use `theme` for direct theme assignment or `themeMap` to map values to semantic themes. `classesMap` is supported for backward compatibility but not recommended.

**Priority**: `theme` → `themeMap` → `classesMap` → `colour` → `govuk-tag--grey` (default)

**Note**: Invalid theme names in `themeMap` will render as plain text (NONE theme).

**Theme Reference**:

The component supports standard themes that map to GovUK tag colours:

- `NEUTRAL` → grey (`govuk-tag--grey`)
- `INFO` → light blue (`govuk-tag--blue`)
- `NOTICE` → yellow (`govuk-tag--yellow`)
- `ERROR` → red (`govuk-tag--red`)
- `WARN` → orange (`govuk-tag--orange`)
- `SUCCESS` → green (`govuk-tag--green`)
- `NONE` → plain text (no tag wrapper)

**Examples**:

Using theme (recommended for single status):

```
{
  "component": "status",
  "text": "NEW",
  "theme": "INFO"
}
```

Using themeMap (recommended for mapping multiple status values):

```
{
  "label": "Status",
  "component": "status",
  "text": "@.agreementStatus",
  "themeMap": {
    "OFFERED": "NOTICE",
    "ACCEPTED": "INFO",
    "WITHDRAWN": "NEUTRAL"
  }
}
```

Using NONE theme for plain text:

```
{
  "component": "status",
  "text": "Plain Status",
  "theme": "NONE"
}
```

For 'NONE' theme, renders plain text without tag wrapper.

---

### 5. URL Component

**Purpose**: Links

**Parameters**:

- `href` (required): Link URL
- `text` (required): Link text
- `target` (optional): Defaults to `"_self"` (same tab/window). Set to `"_blank"` for a new tab/window.
- `rel` (optional): Defaults to `"noopener noreferrer"` when `target` is `"_blank"`. Provide your own value (or `""`) to override/omit it; otherwise omitted.
- `classes` (optional): Additional CSS classes. No default classes are added—include `govuk-link` yourself if you want the GOV.UK link style.
- `download` (optional): When `true`, adds the HTML `download` attribute, so the browser downloads the linked file instead of opening it. `target` then has no default. If the link's response is an error, the browser shows a failed download rather than the error page. Leave `download` out when the response sends `Content-Disposition: attachment`, which downloads the file by itself.

**Examples**:

- Open in the same tab (default):

```
{
  "component": "url",
  "href": "https://example.com/document.pdf",
  "text": "View detailed check data (PDF)"
}
```

Output: `<a href="https://example.com/document.pdf" target="_self">View detailed check data (PDF)</a>`

- Open in a new tab:

```
{
  "component": "url",
  "href": "https://example.com/document.pdf",
  "text": "View detailed check data (PDF)",
  "target": "_blank"
}
```

Output: `<a href="https://example.com/document.pdf" target="_blank" rel="noopener noreferrer">View detailed check data (PDF)</a>`

- Download a file:

```
{
  "component": "url",
  "href": "/public/guidance.pdf",
  "text": "Download the guidance (PDF)",
  "download": true,
  "classes": "govuk-link"
}
```

Output: `<a href="/public/guidance.pdf" class="govuk-link" download>Download the guidance (PDF)</a>`

---

### 6. Ordered List Component

**Purpose**: Numbered lists

```
{
  "component": "ordered-list",
  "items": [
    { "text": "Applicant has applied for more than the total available area." },
    { "text": "Bold item", "classes": "govuk-!-font-weight-bold" },
    { "component": "url", "href": "/details", "text": "Item with a link" }
  ],
  "classes": "govuk-list govuk-list--number",
  "id": "failure-reasons"
}
```

**Parameters**:

- `items` (required): Array of list items
- `classes` (optional): CSS classes (defaults to `govuk-list govuk-list--number`)
- `id` (optional): HTML ID attribute

**Item Syntax**:

Items support the same simplified syntax as paragraphs:

- **Simple text**: `{ "text": "list item text" }`
- **Styled text**: `{ "text": "styled text", "classes": "govuk-!-font-weight-bold" }`
- **Other components**: `{ "component": "url", "href": "/link", "text": "link text" }`

The `component` property defaults to `"text"` when omitted.

**Output**: `<ol class="govuk-list govuk-list--number">...</ol>`

---

### 7. Unordered List Component

**Purpose**: Bulleted lists

```
{
  "component": "unordered-list",
  "items": [
    { "text": "First item" },
    { "text": "Important item", "classes": "govuk-!-font-weight-bold" },
    { "component": "url", "href": "/more", "text": "Item with link" }
  ],
  "classes": "govuk-list govuk-list--bullet",
  "id": "example-list"
}
```

**Parameters**:

- `items` (required): Array of list items
- `classes` (optional): CSS classes (defaults to `govuk-list govuk-list--bullet`)
- `id` (optional): HTML ID attribute

**Item Syntax**:

Items support the same simplified syntax as paragraphs:

- **Simple text**: `{ "text": "list item text" }`
- **Styled text**: `{ "text": "styled text", "classes": "govuk-!-font-weight-bold" }`
- **Other components**: `{ "component": "url", "href": "/link", "text": "link text" }`

The `component` property defaults to `"text"` when omitted.

**Output**: `<ul class="govuk-list govuk-list--bullet">...</ul>`

---

### 8. Summary List Component

**Purpose**: Key-value pairs in GOV.UK summary list format

```
{
  "component": "summary-list",
  "title": "Check details",
  "rows": [
    {
      "label": "Parcel ID",
      "text": "AA0301 0302"
    },
    {
      "label": [
        { "component": "text", "text": "Status " },
        { "component": "status", "text": "URGENT", "colour": "red" }
      ],
      "text": [
        { "component": "text", "text": "100 ha " },
        { "component": "status", "text": "PASSED", "colour": "green" },
        { "component": "text", "text": " - " },
        { "component": "url", "href": "/details", "text": "View details" }
      ]
    }
  ]
}
```

**Parameters**:

- `rows` (required): Array of row objects with `label` and `text`
- `title` (optional): Heading above the summary list (renders as h3)

**Row Structure**:

- `label` (required): String OR array of dynamic components for the row label
- `text` (required): String OR array of dynamic components for the row value

**Flexible Syntax**:

Both `label` and `text` support two formats for maximum flexibility:

1. **Simple string** (for convenience):

   ```
   {
     "label": "Name",
     "text": "Example Caseworker"
   }
   ```

2. **Array of components** (for rich content):
   ```
   {
     "label": [
       { "component": "text", "text": "Priority " },
       { "component": "status", "text": "HIGH", "colour": "red" }
     ],
     "text": [
       { "component": "status", "text": "COMPLETED", "colour": "green" },
       { "component": "text", "text": " - " },
       { "component": "url", "href": "/view", "text": "View details" }
     ]
   }
   ```

---

### 9. Details Component

**Purpose**: Expandable/collapsible content

```
{
  "component": "details",
  "summaryItems": [
    {
      "text": "Available area check",
      "classes": "govuk-details__summary-text"
    },
    {
      "component": "status",
      "text": "Failed",
      "colour": "red",
      "classes": "govuk-!-margin-left-8"
    }
  ],
  "items": [
    {
      "component": "heading",
      "text": "Result",
      "level": 3
    },
    {
      "component": "paragraph",
      "text": "Detailed explanation here"
    }
  ],
  "open": false,
  "id": "check-details"
}
```

**Parameters**:

- `summaryItems` (required): Array of components for the clickable summary
- `items` (required): Array of components for the expandable content
- `open` (optional): Whether details are expanded by default
- `id` (optional): HTML ID attribute
- `classes` (optional): Additional CSS classes

**Output**: `<details class="govuk-details">...</details>`

---

### 10. Container Component

**Purpose**: Groups components with a wrapper div

```
{
  "component": "container",
  "items": [
    {
      "component": "heading",
      "text": "Container Title",
      "level": 3
    },
    {
      "component": "paragraph",
      "text": "Container content"
    }
  ],
  "classes": "govuk-body",
  "id": "grouped-content"
}
```

**Parameters**:

- `items` (required): Array of nested components
- `classes` (optional): CSS classes for the container div
- `id` (optional): HTML ID attribute

**Output**: `<div class="govuk-body" id="grouped-content">...</div>`

---

### 11. Table Component

**Purpose**: Tabular data in GOV.UK table format

```
{
  "component": "table",
  "title": "Check Results",
  "rows": [
    [
      { "label": "Check", "component": "text", "text": "Area validation" },
      { "label": "Result", "component": "status", "text": "PASSED", "colour": "green" }
    ],
    [
      { "label": "Check", "component": "text", "text": "Boundary check" },
      { "label": "Result", "component": "status", "text": "FAILED", "colour": "red" }
    ]
  ],
  "firstCellIsHeader": false
}
```

**Example with component-based head configuration**:

```
{
  "component": "table",
  "title": "Assessment Results",
  "head": [
    {
      "component": "text",
      "text": "Assessment Type",
      "headerClasses": "govuk-!-width-one-third"
    },
    {
      "component": "status",
      "text": "Status",
      "colour": "blue",
      "classes": "govuk-!-font-weight-bold",
      "headerClasses": "sortable-header",
      "attributes": { "data-sortable": "true" }
    },
    {
      "component": "text",
      "text": "Score",
      "format": "numeric"
    },
    {
      "component": "text",
      "text": "Action",
      "headerClasses": "govuk-visually-hidden"
    }
  ],
  "rows": [
    [
      { "component": "text", "text": "Area validation" },
      { "component": "status", "text": "PASSED", "colour": "green" },
      { "component": "text", "text": "95%" },
      { "component": "text", "text": "View details" }
    ],
    [
      { "component": "text", "text": "Boundary check" },
      { "component": "status", "text": "FAILED", "colour": "red" },
      { "component": "text", "text": "72%" },
      { "component": "text", "text": "View details" }
    ]
  ]
}
```

**Example with mixed head items (components and plain objects)**:

```
{
  "component": "table",
  "title": "Mixed Head Example",
  "head": [
    {
      "component": "text",
      "text": "Dynamic Header",
      "classes": "govuk-!-font-weight-bold",
      "headerClasses": "govuk-!-width-one-half"
    },
    {
      "text": "Plain Header",
      "format": "numeric"
    },
    {
      "component": "status",
      "text": "Status",
      "colour": "green"
    }
  ],
  "rows": [
    [
      { "component": "text", "text": "Data 1" },
      { "component": "text", "text": "100" },
      { "component": "status", "text": "Active", "colour": "green" }
    ]
  ]
}
```

**Parameters**:

- `rows` (required): 2D array where each row contains column objects
- `head` (optional): Array of header cell objects with full GDS table support
- `caption` (optional): Caption text for the table (GDS semantic caption inside `<table>`)
- `captionClasses` (optional): CSS classes for caption size (e.g., "govuk-table**caption--l", "govuk-table**caption--m")
- `firstCellIsHeader` (optional): Whether first cell in each row should be a header

**Head Cell Options**:

Head items can be either:

1. **Dynamic components** - Any dynamic component (text, status, etc.) with optional styling properties
2. **Plain GDS objects** - Standard GDS table head objects with text/html content

**Dynamic Component Head Items**:

- `component` (required): Component type (e.g., "text", "status")
- Component-specific properties (e.g., `text`, `colour` for status component)
- `classes` (optional): CSS classes for the component itself
- `headerClasses` (optional): CSS classes for the table header cell (`<th>`)
- `format` (optional): Adds `govuk-table__header--{format}` class (e.g., "numeric")
- `colspan` (optional): Column span attribute
- `rowspan` (optional): Row span attribute
- `attributes` (optional): Object of additional HTML attributes

**Plain GDS Head Objects**:

- `text` (optional): Plain text content
- `html` (optional): HTML content (takes precedence over text)
- `classes` (optional): Additional CSS classes
- `format` (optional): Adds `govuk-table__header--{format}` class (e.g., "numeric")
- `colspan` (optional): Column span attribute
- `rowspan` (optional): Row span attribute
- `attributes` (optional): Object of additional HTML attributes

**Row Structure**:

- If `head` is not provided, first row defines column headers via `label` field
- Each cell can contain any dynamic component (text, status, url, etc.)
- Cells support the full component system with nesting

**Output**: GOV.UK Table component with optional heading

**Note**: For component-based head items, `classes` applies to the component content while `headerClasses` applies to the `<th>` element. This allows separate styling for the header cell and its content.

---

### 12. Accordion Component

**Purpose**: Collapsible sections to progressively reveal content

```
{
  "component": "accordion",
  "id": "static-accordion",
  "items": [
    {
      "heading": [
        { "component": "text", "text": "Section 1" }
      ],
      "summary": [
        { "component": "text", "text": "Optional summary text" }
      ],
      "expanded": false,
      "content": [
        {
          "component": "paragraph",
          "text": "Content here"
        }
      ]
    },
    {
      "heading": [
        { "component": "text", "text": "Payment details " },
        { "component": "status", "text": "OVERDUE", "colour": "red" }
      ],
      "summary": [
        { "component": "text", "text": "Action required" }
      ],
      "content": [
        {
          "component": "heading",
          "text": "Outstanding balance",
          "level": 3
        },{
          "component": "unordered-list",
          "items": [
            { "text": "Invoice #123: £500" },
            { "text": "Invoice #124: £300" }
          ]
        }

      ]
    }
  ],
  "classes": "custom-accordion-class"
}
```

**Parameters**:

- `items` (required): Array of accordion section objects
- `id` (optional): HTML ID attribute (defaults to `accordion-default`)
- `classes` (optional): Additional CSS classes
- `rememberExpanded` (optional): Whether to remember expanded/collapsed state in browser sessionStorage (defaults to `true` if not specified)

**Item Structure**:

- `heading` (required): Array of dynamic components for the section heading
- `content` (required): Array of dynamic components to display in the section
- `summary` (optional): Array of dynamic components for additional context shown in collapsed state
- `expanded` (optional): Boolean to control if section is open by default

**State Persistence**:

By default, GOV.UK Frontend remembers which accordion sections are expanded when users navigate away and return to the page (within the same session). This uses browser sessionStorage.

To disable this behavior and always start with sections collapsed:

```
{
  "component": "accordion",
  "id": "my-accordion",
  "rememberExpanded": false,
  "items": [...]
}
```

**Output**: `<div class="govuk-accordion" data-module="govuk-accordion">...</div>`

---

### 13. Line Break Component

**Purpose**: Inserts a line break to control text flow and layout

```
{
  "component": "line-break"
}
```

**Parameters**: None

**Use Cases**:

- Force line breaks within containers for layout control
- Create vertical spacing between inline elements
- Control text flow without additional CSS
- Break up related content visually

**Output**: `<br>`

**Example: Mixed inline content with line breaks**:

```
{
  "component": "container",
  "items": [
    {
      "component": "status",
      "text": "COMPLETE",
      "colour": "green"
    },
    {
      "component": "text",
      "text": " - Task finished successfully"
    },
    {
      "component": "line-break"
    },
    {
      "component": "url",
      "href": "/next",
      "text": "Continue to next step"
    }
  ]
}
```

**Example: Creating vertical spacing with multiple line breaks**:

```
{
  "component": "container",
  "items": [
    {
      "component": "heading",
      "text": "Section Title",
      "level": 3
    },
    {
      "component": "line-break"
    },
    {
      "component": "line-break"
    },
    {
      "component": "paragraph",
      "text": "Content with extra spacing above"
    }
  ]
}
```

**Notes**:

- Simple semantic HTML `<br>` element
- No parameters required - just specify the component type
- Can be used multiple times consecutively for additional vertical space
- Particularly useful in containers to control layout without custom CSS

---

### 14. Repeat Component

**Purpose**: Iterate over an array and repeat content for each item without adding a wrapper element. This is a control-flow component that flattens its output into the parent container.

```json
{
  "component": "repeat",
  "itemsRef": "@.actions[*]",
  "items": [
    {
      "label": "Action",
      "text": "@.description"
    },
    {
      "label": "Action code",
      "text": "@.code"
    }
  ]
}
```

**Parameters**:

- `component` (required): Must be `"repeat"`
- `itemsRef` (required): JSONPath expression pointing to an array. Must use `[*]` wildcard to iterate over items.
  - Root reference: `"$.parcels[*]"` (from document root)
  - Row reference: `"@.actions[*]"` (from current row context)
- `items` (required): Array of component definitions to repeat for each item. Can be a single object or array of objects.

**Behavior**:

- Iterates over each item in the referenced array
- For each item, resolves the `items` template with that item as the row context (`@.` references)
- Flattens all resolved items into the parent array (no wrapper element)
- Works inside any array context: summary list rows, table rows, accordion content, etc.

**Output**: Array of resolved components (flattened into parent)

---

**Example 1: Repeating Summary List Rows**

Input data:

```json
{
  "parcelId": "10001",
  "actions": [
    {
      "code": "CMOR1",
      "description": "Assess moorland",
      "annualPaymentPence": 35150
    },
    {
      "code": "UPL1",
      "description": "Upland management",
      "annualPaymentPence": 42000
    }
  ]
}
```

Workflow definition:

```json
{
  "component": "summary-list",
  "rows": [
    {
      "label": "Land parcel",
      "text": "@.parcelId"
    },
    {
      "component": "repeat",
      "itemsRef": "@.actions[*]",
      "items": [
        {
          "label": "Action",
          "text": "@.description"
        },
        {
          "label": "Action code",
          "text": "@.code"
        },
        {
          "label": "Annual payment",
          "text": "@.annualPaymentPence",
          "format": "penniesToPounds"
        }
      ]
    }
  ]
}
```

Resolved output (what gets rendered):

```json
{
  "component": "summary-list",
  "rows": [
    {
      "label": "Land parcel",
      "text": "10001"
    },
    {
      "label": "Action",
      "text": "Assess moorland"
    },
    {
      "label": "Action code",
      "text": "CMOR1"
    },
    {
      "label": "Annual payment",
      "text": "£351.50"
    },
    {
      "label": "Action",
      "text": "Upland management"
    },
    {
      "label": "Action code",
      "text": "UPL1"
    },
    {
      "label": "Annual payment",
      "text": "£420.00"
    }
  ]
}
```

---

**Example 2: Nested Repeat in Accordion**

Input data:

```json
{
  "parcels": [
    {
      "parcelId": "10001",
      "actions": [
        { "code": "CMOR1", "description": "Assess moorland" },
        { "code": "CMOR2", "description": "Restore moorland" }
      ]
    },
    {
      "parcelId": "10002",
      "actions": [{ "code": "UPL1", "description": "Upland management" }]
    }
  ]
}
```

Workflow definition:

```json
{
  "component": "accordion",
  "itemsRef": "$.parcels[*]",
  "items": {
    "heading": [
      {
        "text": "@.parcelId"
      }
    ],
    "content": [
      {
        "component": "summary-list",
        "rows": [
          {
            "component": "repeat",
            "itemsRef": "@.actions[*]",
            "items": [
              {
                "label": "Action",
                "text": "@.description"
              },
              {
                "label": "Code",
                "text": "@.code"
              }
            ]
          }
        ]
      }
    ]
  }
}
```

Result: An accordion with 2 sections (one per parcel), each containing a summary list with repeated action rows.

---

**Example 3: Simple List Repeat**

```json
{
  "component": "repeat",
  "itemsRef": "$.tags[*]",
  "items": {
    "component": "paragraph",
    "text": "@."
  }
}
```

When `$.tags` is `["organic", "upland", "woodland"]`, this creates 3 paragraph components.

---

**Notes**:

- The `repeat` component doesn't render its own HTML element
- Always use `[*]` in `itemsRef` to iterate over array items
- Within the `items` template, use `@.` to reference fields on the current item
- Can be nested inside accordions, tables, or other repeat components
- The `items` property can be a single component or an array of components

---

### 15. Warning Text Component

**Purpose**: Important warning messages with icon and accessible text

```
{
  "component": "warning-text",
  "text": "You can be fined up to £5,000 if you do not register.",
  "iconFallbackText": "Warning",
  "classes": "custom-warning-class"
}
```

**Parameters**:

- `text` (required): Warning message text
- `iconFallbackText` (optional): Accessible fallback text for icon (defaults to "Warning")
- `classes` (optional): Additional CSS classes
- `attributes` (optional): Object of additional HTML attributes

**Output**: `<div class="govuk-warning-text">...</div>`

**Example with custom icon text**:

```
{
  "component": "warning-text",
  "text": "You can be fined up to £5,000 if you do not register.",
  "iconFallbackText": "Legal warning",
  "classes": "legal-warning",
  "attributes": { "data-testid": "legal-warning" }
}
```

**Example with nested components for rich formatting**:

```
{
  "component": "warning-text",
  "text": "You can be fined up to £5,000 if you do not register.",
  "iconFallbackText": "Legal warning"
}
```

**Note**: Text content is automatically escaped for security. For rich formatting, use nested components within containers instead of HTML.

**Usage Notes**:

- Use for important warnings about consequences of actions or inaction
- Icon is automatically included with "!" symbol
- Screen reader text is automatically added for accessibility
- Can be used within containers, accordions, and other components

---

### 16. Alert Component

**Purpose**: Display notifications and alerts using MOJ Design System alert component

```
{
  "component": "alert",
  "title": "Information alert",
  "text": "This is an information alert.",
  "variant": "information",
  "dismissible": false
}
```

**Parameters**:

- `text` (required): The alert message text (automatically escaped for security)
- `title` (required): A short title for the alert, used as a unique accessible label
- `variant` (optional): Alert type - "information", "success", "warning", or "error" (defaults to "information")
- `showTitleAsHeading` (optional): Set to `true` to display the title as a heading (defaults to `false`)
- `headingTag` (optional): HTML tag for heading if `showTitleAsHeading` is true ("h2", "h3", or "h4", defaults to "h2")
- `role` (optional): Overrides the role attribute (defaults to "region")
- `disableAutoFocus` (optional): If role is "alert", set to `true` to disable auto-focus behavior
- `dismissible` (optional): Set to `true` to allow the alert to be dismissed (defaults to `false`)
- `dismissText` (optional): Text for the dismiss button (defaults to "Dismiss")
- `focusOnDismissSelector` (optional): CSS selector for element to focus on when dismissed
- `classes` (optional): Additional CSS classes
- `attributes` (optional): Object of additional HTML attributes

**Examples**:

**Information alert (default)**:

```
{
  "component": "alert",
  "title": "System update",
  "text": "The system will be updated tonight at 2 AM."
}
```

**Success alert with heading**:

```
{
  "component": "alert",
  "variant": "success",
  "title": "File uploaded successfully",
  "text": "Your document has been uploaded and is being processed.",
  "showTitleAsHeading": true
}
```

**Warning alert with dismissal**:

```
{
  "component": "alert",
  "variant": "warning",
  "title": "Action required",
  "text": "Please review the changes before proceeding.",
  "dismissible": true
}
```

**Error alert**:

```
{
  "component": "alert",
  "variant": "error",
  "title": "Upload failed",
  "text": "The file could not be uploaded. Please try again."
}
```

---

### 17. Back Link Component

**Purpose**: A link back to the previous page, placed above the page heading, using the GOV.UK back link component

```
{
  "component": "back-link",
  "text": "Back to application checks",
  "href": "/case-types/water-management/application-checks"
}
```

**Parameters**:

- `text` (required): Link text (automatically escaped for security)
- `href` (required): The address to link back to
- `classes` (optional): Additional CSS classes
- `attributes` (optional): Object of additional HTML attributes

**Output**: `<a href="..." class="govuk-back-link">...</a>`

**Usage Notes**:

- Use once per page, before the main heading
- The backend resolves `href` from the workflow config, for example `$.listHref` on a dedupe group page

---

### 18. Comparison Table Component

**Purpose**: Shows items side by side, one column each, with labelled rows grouped into sections. Used on a dedupe group's Compare page, one column per application

```
{
  "component": "comparison-table",
  "caption": "Applications for SBI 900000001, one column for each case ID",
  "emptyValue": "Not asked",
  "columns": [{ "text": "Case CASE-1" }, { "text": "Case CASE-2" }],
  "sections": [
    {
      "title": "Water source",
      "rows": [
        {
          "label": "Where the water will come from",
          "values": [["Rainwater harvesting", "Borehole"], []]
        }
      ]
    }
  ]
}
```

**Parameters**:

- `columns` (required): The column headings, each `{ "text": "..." }`
- `sections` (required): Each with a `title` and `rows`; each row has a `label` and `values`, one per column
- `values`: Each value is a list of lines, shown one per line; an empty list shows `emptyValue`
- `caption` (optional): Hidden caption for screen readers, also the name of the scrolling region, which is "Comparison table" without one
- `emptyValue` (optional): What a cell with no lines shows, for example "Not asked"
- `classes` (optional): Additional CSS classes on the scrolling region

**Output**: A `govuk-table` inside a focusable `div.app-comparison-table` region, with `<th scope="col">` column headings, a `<tbody>` per section headed by `<th scope="rowgroup">`, and `<th scope="row">` row labels

**Usage Notes**:

- The table scrolls sideways when its columns don't fit. From the tablet breakpoint up, the label column is kept in view
- The label column is 17.5rem wide and each column 40rem, with a divider between columns. Below the tablet breakpoint every column is 15rem and the label column scrolls with the rest, so it doesn't cover the answers on a small screen or at 400% zoom
- A cell with no lines shows `emptyValue` in the secondary text colour
- The empty cells beside a section title carry on the column dividers and are hidden from screen readers
- The region takes keyboard focus (`tabindex="0"`) so keyboard users can scroll it; the focus box shows only for keyboard focus
- All text is escaped
- The backend resolves `columns` and `values` from the workflow config (`columnsRef`, `columnHeading`, and each row's `text` and `format`); see the backend's `docs/WORKFLOW_COMPONENTS.md`

---

### GOV.UK Design System Reference

For complete styling options, refer to the [GOV.UK Design System Styles](https://design-system.service.gov.uk/styles/).

All `classes` parameters support GOV.UK utility classes and component-specific classes
