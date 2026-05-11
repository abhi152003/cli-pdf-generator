# cli-pdf-generator

Generate PDF files from JSON payloads using a local CLI.

`cli-pdf-generator` uses:

- **Oclif** for the command-line interface
- **Handlebars** for HTML templates
- **Playwright** to render the final PDF with headless Chromium

## Installation

```bash
npm install -g cli-pdf-generator
```

The package installs Playwright Chromium during installation. The first install may take a little longer.

## Usage

```bash
pdfgen generate --input payload.json --output invoice.pdf
```

## Example Payload

```json
{
  "template": "invoice",
  "filename": "sample_invoice.pdf",
  "data": {
    "company": {
      "name": "Sample Company"
    },
    "party": {
      "name": "Sample Customer"
    },
    "invoice_no": "INV-001",
    "date": "01-01-2026",
    "items": [
      {
        "description": "Sample Product",
        "hsn": "00000000",
        "qty": "1 Unit",
        "rate": "1000.00/Unit",
        "taxable": "1000.00",
        "tax": "18%",
        "total": "1180.00"
      }
    ],
    "totals": {
      "taxable": "1000.00",
      "tax": "180.00",
      "grand_total": "1180.00"
    }
  }
}
```

## Templates

Supported templates:

- `invoice`
- `generic`

Use the `template` field in your payload to select the template.

## How It Works

```text
JSON payload
  -> Oclif CLI command
  -> Handlebars HTML template
  -> Playwright Chromium PDF render
  -> PDF file
```

The CLI only writes the final PDF file. HTML rendering is internal.

## Local Development

```bash
npm install
npm run check
npm run generate -- --input payload.example.json --output sample_invoice.pdf
```

## Command

```bash
pdfgen generate --input <payload.json> --output <output.pdf>
```

Options:

- `--input`, `-i`: path to the JSON payload file
- `--output`, `-o`: output PDF path
