import { NavLink } from "@mantine/core";
import { Link, useParams } from "react-router";
import { componentsByCategory } from "../../core/components-by-category";

export function SidebarComponents() {
  const params = useParams();

  return (
    <>
      {componentsByCategory.map((category) => (
        <NavLink
          opened
          key={category.category}
          label={category.category}
          leftSection={<category.icon size={"1rem"} />}
          childrenOffset={0}
          rightSection={null}
          disabled
        >
          {category.components.map((component) => (
            <NavLink
              active={params.id === component}
              component={Link}
              to={`/components/${component}`}
              defaultOpened
              key={component}
              label={component}
              styles={{
                label: { marginLeft: "1.75rem" },
              }}
            />
          ))}
        </NavLink>
      ))}
    </>
  );
}
