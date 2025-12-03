import * as ExamplesComponents from "./examples-list";

const exampleComponents = Object.entries(ExamplesComponents).map(
  ([name, Component]) => ({
    name: name.replace("Example", ""),
    content: <Component />,
  })
);

const exampleComponentsSorted = exampleComponents
  .map((component) => component.name)
  .sort((a, b) => a.localeCompare(b));

export { exampleComponents, exampleComponentsSorted };
