import { revalidatePath } from "next/cache";

export function revalidateAppsPaths() {
  const paths = [
    "/dashboard/apps",
    "/[locale]/dashboard/apps",
    "/dashboard/apps/installed",
    "/[locale]/dashboard/apps/installed",
    "/dashboard/apps/developer",
    "/[locale]/dashboard/apps/developer",
  ];

  for (const path of paths) {
    if (path.includes("[locale]")) {
      revalidatePath(path, "page");
    } else {
      revalidatePath(path);
    }
  }
}
