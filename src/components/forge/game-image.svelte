<!--
  An image of the game on a card, loaded when the page comes near it. Its card names what it
  shows, so its own text is empty. The card gives it its size: nothing moves when it comes.
-->
<script lang="ts">
  import { whenNear } from "../../scripts/near-screen";
  import { gameImage } from "./game-images";

  interface Props {
    /** The name of the file, without its extension: `class-ranger`. */
    name: string;
  }

  const { name }: Props = $props();

  let near = $state(false);
</script>

<img
  src={near ? gameImage(name) : undefined}
  alt=""
  decoding="async"
  {@attach (element) => whenNear(element, () => (near = true))}
/>
