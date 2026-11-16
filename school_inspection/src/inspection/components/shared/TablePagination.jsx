import React from "react";
import { Pagination } from "@dhis2/ui";
import classes from "./Shared.module.css";

export function TablePagination({ page, pageCount, pageSize, total, onPageChange }) {
  return (
    <div className={classes.pagination}>
      <Pagination
        hidePageSizeSelect
        page={page}
        pageCount={pageCount}
        pageSize={pageSize}
        total={total}
        onPageChange={onPageChange}
      />
    </div>
  );
}
