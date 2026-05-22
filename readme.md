# googlesheet-to-json

Convert **public Google Sheets** into structured JSON.

`googlesheet-to-json` reads one or more worksheets from a Google Sheet URL and converts rows into arrays of objects using the **first row as headers**.

No browser automation. No Playwright. No authentication required for public sheets.

---

## Features

- Convert Google Sheets → JSON
- Read specific worksheets
- Auto-read all worksheets
- Use first row as object keys
- Trim header names
- Convert headers to camelCase
- Remove empty columns
- Remove empty rows
- Parse numbers automatically
- Parse dates automatically
- Configurable error handling

---

## Installation

```bash
npm install googlesheet-to-json
```

---

## Basic Usage

```js
const { parseSheet } =
    require(
        "googlesheet-to-json"
    );

(async () => {
    const data =
        await parseSheet({
            url:
                "https://docs.google.com/spreadsheets/d/XXXXX/edit",

            tabs: [
                "Sheet1",
            ],
        });

    console.log(data);
})();
```

---

## Example Output

Spreadsheet:

| Student Name | Gender | Grade |
|-------------|--------|-------|
| Alexandra | Female | 4 |
| Andrew | Male | 1 |

Output:

```json
{
  "Sheet1": [
    {
      "Student Name": "Alexandra",
      "Gender": "Female",
      "Grade": 4
    },
    {
      "Student Name": "Andrew",
      "Gender": "Male",
      "Grade": 1
    }
  ]
}
```

---

## API

### `parseSheet(config)`

Returns:

```js
Promise<Object>
```

### Parameters

| Property | Type | Required | Description |
|----------|------|----------|-------------|
| url | string | Yes | Google Sheet URL |
| tabs | string[] | No | Worksheets to read |
| options | object | No | Parsing options |

---

## Configuration Options

### `trimHeaders`

Remove leading/trailing spaces from headers.

Default:

```js
true
```

Example:

```text
" Student Name "
```

↓

```text
"Student Name"
```

---

### `camelCaseHeaders`

Convert headers into camelCase.

Default:

```js
false
```

Example:

```text
Student Name
```

↓

```text
studentName
```

---

### `dropEmptyColumns`

Remove properties with empty values.

Default:

```js
true
```

Example:

Before:

```json
{
  "name": "John",
  "email": ""
}
```

After:

```json
{
  "name": "John"
}
```

---

### `dropEmptyRows`

Remove rows with no values.

Default:

```js
true
```

---

### `parseNumbers`

Convert numeric strings into numbers.

Default:

```js
true
```

Example:

Before:

```json
{
  "price": "100"
}
```

After:

```json
{
  "price": 100
}
```

---

### `parseDates`

Convert detected dates into JavaScript `Date`.

Default:

```js
true
```

Example:

Before:

```json
{
  "createdAt": "2026-05-22"
}
```

After:

```js
{
  createdAt:
    Date(...)
}
```

---

### `onError`

Behavior when worksheet parsing fails.

Options:

```js
"skip"
"throw"
```

Default:

```js
"skip"
```

Example:

```js
onError: "throw"
```

---

## Parse Specific Worksheets

```js
const data =
    await parseSheet({
        url,
        tabs: [
            "Students",
            "Teachers",
        ],
    });
```

Output:

```json
{
  "Students": [],
  "Teachers": []
}
```

---

## Parse All Worksheets

Omit `tabs`.

```js
const data =
    await parseSheet({
        url,
    });
```

All worksheets will be parsed.

---

## Full Example

```js
const {
    parseSheet,
} =
require(
    "googlesheet-to-json"
);

(async () => {

const data =
await parseSheet({

url:
"https://docs.google.com/spreadsheets/d/XXXXX/edit",

options: {

trimHeaders:
true,

camelCaseHeaders:
true,

dropEmptyColumns:
true,

dropEmptyRows:
true,

parseNumbers:
true,

parseDates:
true,

onError:
"skip",

},

});

console.log(
JSON.stringify(
data,
null,
2
)
);

})();
```

Example output:

```json
{
  "students": [
    {
      "studentName": "Alexandra",
      "grade": 4
    }
  ]
}
```

---

## Requirements

- Node.js 18+

---

## Notes

This package supports:

- Public Google Sheets
- Sheets shared with **Anyone with the link**

Private sheets require custom authentication.

---

## License

MIT