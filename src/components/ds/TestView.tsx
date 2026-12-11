import React from "react";
import { CatalogPart1 } from "./CatalogPart1";
import { CatalogPart2 } from "./CatalogPart2";
import { CatalogPart3 } from "./CatalogPart3";
import { CatalogPart4 } from "./CatalogPart4";

const CORE_TEST_IDS = new Set([
  "button",
  "badge",
  "card",
  "input",
  "select",
  "checkbox",
  "switch",
  "tabs",
  "alert",
  "avatar",
  "progress",
  "dialog",
  "dropdown-menu",
  "table",
]);

export const TestView: React.FC = () => {
  return (
    <div className="space-y-8 pb-12">
      <header className="space-y-2 border-b border-border pb-6">
        <h1 className="ds-heading text-3xl font-bold tracking-tight text-foreground">
          Test
        </h1>
        <p className="text-sm text-muted-foreground max-w-2xl">
          Live linear overview of the core UID catalog components. Any change in the right-hand studio updates all of them in real time.
        </p>
      </header>

      <div className="space-y-10">
        <CatalogPart1 visibleIds={CORE_TEST_IDS} />
        <CatalogPart2 visibleIds={CORE_TEST_IDS} />
        <CatalogPart3 visibleIds={CORE_TEST_IDS} />
        <CatalogPart4 visibleIds={CORE_TEST_IDS} />
      </div>
    </div>
  );
};
