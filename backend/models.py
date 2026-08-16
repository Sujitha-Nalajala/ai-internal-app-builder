"""
App schema models.

The core idea of this project: a natural-language description of an internal
tool gets translated into this structured schema, and the frontend renders
the schema into a working application. The schema is intentionally small and
generic — a handful of component types that cover most internal-tool CRUD
screens (tables, buttons with actions, filters, search).
"""
from __future__ import annotations
from typing import Any, Literal, Optional
from pydantic import BaseModel, Field


class RowAction(BaseModel):
    label: str
    actionType: Literal["update_field", "remove_row"]
    field: Optional[str] = None
    value: Optional[Any] = None
    confirm: bool = False
    # which values this action applies to (e.g. only show "Approve" on Pending rows)
    visibleWhenField: Optional[str] = None
    visibleWhenValue: Optional[Any] = None


class TableComponent(BaseModel):
    id: str
    type: Literal["table"] = "table"
    dataSource: str
    columns: list[str]
    rowActions: list[RowAction] = Field(default_factory=list)


class FilterComponent(BaseModel):
    id: str
    type: Literal["filter"] = "filter"
    label: str
    field: str
    dataSource: str


class SearchComponent(BaseModel):
    id: str
    type: Literal["search"] = "search"
    placeholder: str
    field: str
    dataSource: str


Component = TableComponent | FilterComponent | SearchComponent


class DataSource(BaseModel):
    name: str
    records: list[dict[str, Any]]


class Page(BaseModel):
    name: str
    dataSources: list[DataSource]
    components: list[dict[str, Any]]  # kept loose here; validated/discriminated in llm_service


class AppSchema(BaseModel):
    name: str
    description: str = ""
    pages: list[Page]


class GenerateRequest(BaseModel):
    prompt: str


class ModifyRequest(BaseModel):
    schema_: AppSchema = Field(alias="schema")
    instruction: str

    class Config:
        populate_by_name = True


class GenerateResponse(BaseModel):
    schema_: AppSchema = Field(alias="schema")

    class Config:
        populate_by_name = True
