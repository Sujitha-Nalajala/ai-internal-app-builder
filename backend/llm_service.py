"""
Talks to the Anthropic API to turn a natural-language internal-tool
description into the structured AppSchema (models.py), and to apply
natural-language modifications to an existing schema.

The model never talks to a database. It produces a schema PLUS a small
set of realistic mock records so the generated app is immediately usable.
"""
import json
import os
import re

from anthropic import Anthropic
from pydantic import ValidationError

from models import AppSchema

MODEL = os.environ.get("ANTHROPIC_MODEL", "claude-sonnet-5")

_client: Anthropic | None = None


def _get_client() -> Anthropic:
    global _client
    if _client is None:
        api_key = os.environ.get("ANTHROPIC_API_KEY")
        if not api_key:
            raise RuntimeError(
                "ANTHROPIC_API_KEY is not set. Copy backend/.env.example to "
                "backend/.env and add your key."
            )
        _client = Anthropic(api_key=api_key)
    return _client


SCHEMA_SPEC = """
You translate a plain-English description of an internal business tool into
a JSON app schema. Output ONLY valid JSON — no markdown fences, no prose,
no commentary before or after.

Schema shape:
{
  "name": "string, short app name",
  "description": "one sentence describing the app",
  "pages": [
    {
      "name": "string",
      "dataSources": [
        {
          "name": "string, e.g. 'employees'",
          "records": [ { "...fields...": "..." }, ... 6-10 realistic sample rows ... ]
        }
      ],
      "components": [
        // one of:
        {
          "id": "unique-id",
          "type": "table",
          "dataSource": "must match a dataSources[].name",
          "columns": ["field1", "field2", ...],   // must be keys present in the records
          "rowActions": [
            {
              "label": "Approve",
              "actionType": "update_field" | "remove_row",
              "field": "status",                  // required for update_field
              "value": "Approved",                 // required for update_field
              "confirm": false,                    // true if this action should ask for confirmation first
              "visibleWhenField": "status",         // optional: only show this action on rows matching a value
              "visibleWhenValue": "Pending"
            }
          ]
        },
        {
          "id": "unique-id",
          "type": "filter",
          "label": "Department",
          "field": "department",                  // must be a key present in the records
          "dataSource": "employees"
        },
        {
          "id": "unique-id",
          "type": "search",
          "placeholder": "Search employee...",
          "field": "name",
          "dataSource": "employees"
        }
      ]
    }
  ]
}

Rules:
- Every "field" referenced by a filter, search, or rowAction must exist as a key on every record in the matching dataSource.
- Every table "columns" entry must exist as a key on every record in the matching dataSource.
- Generate 6-10 believable sample records per data source, with varied values (so filters/search/actions have something to demonstrate).
- Prefer 1-3 rowActions per table when the request implies workflow (approve/reject/delete/etc).
- Keep component ids short, unique, kebab-case.
- Only use the component types listed above (table, filter, search). Do not invent new types.
- Output raw JSON only.
"""

MODIFY_SPEC = """
You modify an existing app JSON schema based on a natural-language instruction.
Output ONLY the complete, updated JSON schema — no markdown fences, no prose.
Preserve everything not related to the instruction (existing data, ids, other
components). Follow the same schema shape and rules as schema generation:
component types are table, filter, search; every referenced field must exist
in the matching dataSource's records; table columns must exist as record keys.
If the instruction asks to add a confirmation step to a button, set that
rowAction's "confirm" to true. If it asks to filter what's shown by default,
prefer adding/adjusting a "filter" or "search" component rather than deleting data.
"""


def _extract_json(text: str) -> dict:
    text = text.strip()
    # Strip markdown fences if the model added them despite instructions.
    text = re.sub(r"^```(json)?", "", text.strip())
    text = re.sub(r"```$", "", text.strip())
    text = text.strip()
    # Fall back to grabbing the outermost {...} block.
    if not text.startswith("{"):
        match = re.search(r"\{.*\}", text, re.DOTALL)
        if match:
            text = match.group(0)
    return json.loads(text)


def _call_model(system: str, user: str) -> dict:
    client = _get_client()
    response = client.messages.create(
        model=MODEL,
        max_tokens=4096,
        system=system,
        messages=[{"role": "user", "content": user}],
    )
    raw = "".join(block.text for block in response.content if block.type == "text")
    return _extract_json(raw)


def generate_schema(prompt: str) -> AppSchema:
    data = _call_model(SCHEMA_SPEC, f"Build this internal tool:\n\n{prompt}")
    try:
        return AppSchema.model_validate(data)
    except ValidationError as e:
        raise ValueError(f"Model produced an invalid schema: {e}") from e


def modify_schema(schema: AppSchema, instruction: str) -> AppSchema:
    current = schema.model_dump()
    user = (
        f"Current schema:\n{json.dumps(current, indent=2)}\n\n"
        f"Instruction: {instruction}"
    )
    data = _call_model(MODIFY_SPEC, user)
    try:
        return AppSchema.model_validate(data)
    except ValidationError as e:
        raise ValueError(f"Model produced an invalid schema: {e}") from e
