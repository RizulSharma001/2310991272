/**
 * Knapsack Domain Algorithm
 *
 * Solves the 0/1 Knapsack problem to select the optimal subset of
 * vehicle maintenance tasks that maximises total operational impact
 * within a given mechanic-hour budget.
 *
 * Approach: Bottom-up Dynamic Programming
 *   - Time Complexity : O(n × W)  where n = number of tasks, W = budget
 *   - Space Complexity: O(n × W)  — uses full DP table for backtracking
 *
 * No external algorithm libraries used — pure implementation as required.
 */

const { info, debug, warn } = require("../utils/logger");

/**
 * Validates that each task has the required numeric fields.
 *
 * @param {Array} tasks
 * @throws {Error} if any task has invalid fields
 */
function validateTasks(tasks) {
  tasks.forEach((task, idx) => {
    if (typeof task.Duration !== "number" || task.Duration <= 0) {
      throw new Error(
        `Task at index ${idx} (ID: ${task.TaskID}) has invalid Duration: ${task.Duration}`
      );
    }
    if (typeof task.Impact !== "number" || task.Impact < 0) {
      throw new Error(
        `Task at index ${idx} (ID: ${task.TaskID}) has invalid Impact: ${task.Impact}`
      );
    }
  });
}

/**
 * Runs 0/1 Knapsack DP and returns the selected tasks + metadata.
 *
 * @param {Array<{ TaskID: string, Duration: number, Impact: number }>} tasks
 * @param {number} budget - total mechanic-hours available
 * @returns {{
 *   selectedTasks: Array,
 *   totalImpact: number,
 *   totalDuration: number,
 *   budgetUtilized: number,
 *   budgetRemaining: number
 * }}
 */
async function solveKnapsack(tasks, budget) {
  await info("domain", `Starting 0/1 Knapsack for ${tasks.length} tasks with budget=${budget}h`);

  if (!tasks || tasks.length === 0) {
    await warn("domain", "No tasks provided to knapsack solver — returning empty schedule");
    return {
      selectedTasks: [],
      totalImpact: 0,
      totalDuration: 0,
      budgetUtilized: 0,
      budgetRemaining: budget
    };
  }

  if (budget <= 0) {
    await warn("domain", `Budget is ${budget}h — no tasks can be scheduled`);
    return {
      selectedTasks: [],
      totalImpact: 0,
      totalDuration: 0,
      budgetUtilized: 0,
      budgetRemaining: budget
    };
  }

  validateTasks(tasks);

  const n = tasks.length;
  const W = budget;

  // ── Build DP table ────────────────────────────────────────────────────────
  // dp[i][w] = max impact using first i tasks with capacity w
  // Using 1-indexed items for clarity
  const dp = [];
  for (let i = 0; i <= n; i++) {
    dp.push(new Array(W + 1).fill(0));
  }

  await debug("domain", `DP table allocated: ${n + 1} rows × ${W + 1} cols`);

  for (let i = 1; i <= n; i++) {
    const task = tasks[i - 1];
    const weight = task.Duration;
    const value  = task.Impact;

    for (let w = 0; w <= W; w++) {
      if (weight > w) {
        // Cannot include this task in budget w
        dp[i][w] = dp[i - 1][w];
      } else {
        // Take the better of: skip it vs include it
        dp[i][w] = Math.max(dp[i - 1][w], dp[i - 1][w - weight] + value);
      }
    }
  }

  const maxImpact = dp[n][W];
  await info("domain", `DP complete — maximum achievable impact: ${maxImpact}`);

  // ── Backtrack to find selected tasks ──────────────────────────────────────
  const selectedTasks = [];
  let w = W;

  for (let i = n; i >= 1; i--) {
    if (dp[i][w] !== dp[i - 1][w]) {
      // This task was selected
      const task = tasks[i - 1];
      selectedTasks.push(task);
      w -= task.Duration;
    }
  }

  // Reverse to restore original order
  selectedTasks.reverse();

  const totalDuration = selectedTasks.reduce((sum, t) => sum + t.Duration, 0);
  const totalImpact   = selectedTasks.reduce((sum, t) => sum + t.Impact, 0);

  await info(
    "domain",
    `Knapsack solved: selected ${selectedTasks.length}/${n} tasks — ` +
    `impact=${totalImpact}, duration=${totalDuration}h / ${budget}h`
  );

  return {
    selectedTasks,
    totalImpact,
    totalDuration,
    budgetUtilized: totalDuration,
    budgetRemaining: budget - totalDuration
  };
}

module.exports = { solveKnapsack };
