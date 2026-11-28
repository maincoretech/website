<script>
  import { page } from '$app/state';
  import Error from '$lib/site/Error.svelte';
</script>

<Error status={page.status} message={page.error?.message} />
