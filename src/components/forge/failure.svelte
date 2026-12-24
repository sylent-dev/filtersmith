<!-- Why the filters weren't given, and where to say it (specs.md, Home page, its states). -->
<script lang="ts">
  import type { ReportLink } from "./texts";

  interface Props {
    message: string;
    report: ReportLink;
  }

  const { message, report }: Props = $props();
</script>

<p class="error">{message}</p>
<p>
  <a href={report.href} target="_blank" rel="noopener">
    {report.label}<span class="visually-hidden"> ({report.newTab})</span>
  </a>
</p>

<style>
  .error {
    color: var(--color-error);
    text-wrap: balance;
  }
</style>
