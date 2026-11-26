export async function loadDashboard({ fetchImpl = fetch, render }) {
  render({ state: "loading" });

  try {
    const requests = [
      fetchImpl("/data/profile.json"),
      fetchImpl("/data/tasks.json"),
      fetchImpl("/data/notices.json"),
    ];
    const responses = await Promise.all(requests);

    for (const response of responses) {
      if (!response.ok) {
        throw new Error(`HTTP ${response.status}`);
      }
    }

    const [profile, tasks, notices] = await Promise.all(
      responses.map((response) => response.json()),
    );

    const viewModel = {
      state: "success",
      profile,
      openTaskCount: tasks.filter((task) => task.status === "open").length,
      totalTaskCount: tasks.length,
      notices,
    };
    render(viewModel);
    return viewModel;
  } catch (error) {
    const viewModel = {
      state: "error",
      message: error instanceof Error ? error.message : String(error),
    };
    render(viewModel);
    return viewModel;
  }
}
