import { useTranslations } from "next-intl";
import { Checkbox } from "@/components/ui/checkbox";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { cn } from "@/lib/utils/cn";
import TablePagination from "./table-pagination";

type Header = {
  headName: string;
  className?: string;
};

type TableBuilderProps<T> = {
  tableHeader?: React.ReactNode;
  tableHeadNames: Header[];
  tableData: T[];
  hasFooter?: boolean;
  renderRow: (_item: T, _index: number) => React.ReactNode;
  renderExtraRow?: () => React.ReactNode;
  headRowClasses?: string;
  tableHeadClassName?: string;
  emptyState?: React.ReactNode;
  pagination?: {
    currentPage: number;
    limit: number;
  };
  totalPages?: number;
  paginationParamNames?: { page: string; perPage: string };
  totalItems?: number;
  hasCheckbox?: boolean;
  hidePageRows?: boolean;
  onSelectAll?: (_checked: boolean) => void;
  selectedItems?: Set<string | number>;
};

export function TableBuilder<T>({
  tableHeader,
  tableHeadNames,
  tableData,
  renderRow,
  renderExtraRow,
  headRowClasses,
  tableHeadClassName,
  emptyState,
  pagination,
  totalPages,
  paginationParamNames,
  hasCheckbox = false,
  onSelectAll,
  hidePageRows = false,
  selectedItems = new Set(),
}: TableBuilderProps<T>) {
  const t = useTranslations();
  const allSelected = tableData.length > 0 && selectedItems.size === tableData.length;

  return (
    <div className="rounded-xl border-none shadow-none bg-surface-raised p-3">
      {tableHeader && <div className="pb-3">{tableHeader}</div>}
      <Table className="border-collapse border-spacing-0">
        <TableHeader
          className={cn(
            tableHeadClassName,
            // Continuous header bar: paint every th (not the tr) so no gaps,
            // and round only the outer corners of the first/last cells.
            "[&_tr]:border-0 [&_tr]:bg-transparent! [&_tr]:hover:bg-transparent!",
            "[&_th]:bg-brand-primary-weakest! [&_th]:h-14 [&_th]:align-middle",
            "[&_th:first-child]:rounded-ss-lg [&_th:last-child]:rounded-se-lg",
          )}
        >
          <TableRow className={cn(headRowClasses, "h-16")}>
            {hasCheckbox && (
              <TableHead className="w-10">
                <div className="flex items-center justify-center ms-2">
                  <Checkbox
                    checked={allSelected}
                    onCheckedChange={(checked) => onSelectAll?.(checked as boolean)}
                    showInactiveIcon={false}
                  />
                </div>
              </TableHead>
            )}
            {tableHeadNames.map((col) => (
              <TableHead
                key={col.headName}
                // col.className goes last so a column can change the alignment (e.g. text-start)
                className={cn("text-sm text-brand-primary font-semibold text-center dark:text-weak", col.className)}
              >
                {t(col.headName)}
              </TableHead>
            ))}
          </TableRow>
        </TableHeader>

        <TableBody>
          {tableData.length === 0 ? (
            <TableRow>
              <TableCell
                colSpan={tableHeadNames.length + (hasCheckbox ? 1 : 0)}
                className="h-[300px] text-center"
              >
                {emptyState || (
                  <div className="flex flex-col items-center justify-center py-12">
                    <p className="text-lg font-semibold text-strong">{t("Common.no_data")}</p>
                    <p className="mt-1 text-sm text-weaker">{t("Common.no_records")}</p>
                  </div>
                )}
              </TableCell>
            </TableRow>
          ) : (
            <>
              {tableData.map((item, index) => renderRow(item, index))}
              {renderExtraRow?.()}
            </>
          )}
        </TableBody>
      </Table>

      {pagination && (
        <div className="flex justify-center items-center w-full ">
          <TablePagination
            hidePageRows={hidePageRows}
            pagination={pagination}
            totalPages={totalPages || 1}
            paramNames={paginationParamNames}
          />
        </div>
      )}
    </div>
  );
}
