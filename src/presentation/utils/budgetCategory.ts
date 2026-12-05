import CategoryDTO from "@application/dto/financial/CategoryDTO";
import { BudgetCategory } from "@domain/entities/travel/TripBudgetEntities";

// Spec 146: a finance category as the budget form keeps it (the picker hands the id, the form needs name and look).
function toBudgetCategory(category: CategoryDTO): BudgetCategory {
  return {
    archived: category.status === "ARCHIVED",
    color: category.iconColor,
    icon: category.icon,
    id: category.id,
    name: category.name,
  };
}

export { toBudgetCategory };
