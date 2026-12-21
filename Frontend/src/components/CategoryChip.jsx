import { categorySlug } from "../lib/posts";

export default function CategoryChip({ category }) {
  // Use the category's normalized slug to select its chip styling
  return <span className={`chip chip--${categorySlug(category)}`}>{category}</span>;
}
