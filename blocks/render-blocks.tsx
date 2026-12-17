// Maps each block "type" in a page's JSON to its React component.
import type { Block } from "./schemas";
import { Hero } from "./hero";
import { Text } from "./text";

export function RenderBlocks({ blocks }: { blocks: Block[] }) {
  return (
    <>
      {blocks.map((block, i) => {
        switch (block.type) {
          case "hero":
            return <Hero key={i} {...block.props} />;
          case "text":
            return <Text key={i} {...block.props} />;
        }
      })}
    </>
  );
}