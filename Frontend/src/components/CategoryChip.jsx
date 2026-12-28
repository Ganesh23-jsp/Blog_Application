import { categorySlug } from "../lib/posts";

export default function CategoryChip({ category }) {
  return <span className={`chip chip--${categorySlug(category)}`}>{category}</span>;
}
