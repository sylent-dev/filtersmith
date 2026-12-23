<!-- The title of a group of questions. -->
<script lang="ts">
  interface Props {
    title: string;
  }

  const { title }: Props = $props();
</script>

<h2>{title}</h2>

<style>
  h2 {
    font-size: var(--size-group);
    font-weight: 800;
    letter-spacing: var(--tracking-title);
    line-height: var(--line-title);
    text-transform: uppercase;
  }
</style>
