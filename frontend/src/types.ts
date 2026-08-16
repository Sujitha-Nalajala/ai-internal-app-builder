export type Record_ = { [key: string]: any };

export interface DataSource {
  name: string;
  records: Record_[];
}

export interface RowAction {
  label: string;
  actionType: "update_field" | "remove_row";
  field?: string;
  value?: any;
  confirm?: boolean;
  visibleWhenField?: string;
  visibleWhenValue?: any;
}

export interface TableComponent {
  id: string;
  type: "table";
  dataSource: string;
  columns: string[];
  rowActions?: RowAction[];
}

export interface FilterComponent {
  id: string;
  type: "filter";
  label: string;
  field: string;
  dataSource: string;
}

export interface SearchComponent {
  id: string;
  type: "search";
  placeholder: string;
  field: string;
  dataSource: string;
}

export type Component = TableComponent | FilterComponent | SearchComponent;

export interface Page {
  name: string;
  dataSources: DataSource[];
  components: Component[];
}

export interface AppSchema {
  name: string;
  description?: string;
  pages: Page[];
}
