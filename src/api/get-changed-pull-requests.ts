import * as core from '@actions/core';
import * as github from '@actions/github';
import {getChangedFiles} from './get-changed-files.js';
import {ClientType} from './types.js';

export async function* getPullRequests(
  client: ClientType,
  prNumbers: number[],
  failOnMissingPr: boolean
) {
  for (const prNumber of prNumbers) {
    core.debug(`looking for pr #${prNumber}`);
    let prData: any;
    try {
      const result = await client.rest.pulls.get({
        owner: github.context.repo.owner,
        repo: github.context.repo.repo,
        pull_number: prNumber
      });
      prData = result.data;
    } catch {
      if (failOnMissingPr) {
        throw new Error(
          `Could not retrieve pull request #${prNumber}. Check that it exists and the workflow token can read pull requests.`
        );
      }
      core.warning(`Could not find pull request #${prNumber}, skipping`);
      continue;
    }

    core.debug(`fetching changed files for pr #${prNumber}`);
    const changedFiles: string[] = await getChangedFiles(client, prNumber);
    if (!changedFiles.length) {
      core.warning(`Pull request #${prNumber} has no changed files, skipping`);
      continue;
    }

    yield {
      data: prData,
      number: prNumber,
      changedFiles
    };
  }
}
