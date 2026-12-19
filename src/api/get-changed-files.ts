import * as core from '@actions/core';
import * as github from '@actions/github';
import {ClientType} from './types.js';

interface ChangedFile {
  filename: string;
  previous_filename?: string;
  patch?: string;
}

export const getChangedFiles = async (client: ClientType, prNumber: number) => {
  const listFilesOptions = client.rest.pulls.listFiles.endpoint.merge({
    owner: github.context.repo.owner,
    repo: github.context.repo.repo,
    pull_number: prNumber
  });

  const listFilesResponse = (await client.paginate(
    listFilesOptions
  )) as ChangedFile[];
  const filesByPath = new Map(
    listFilesResponse.map(file => [file.filename, file])
  );
  const changedFiles = listFilesResponse.map(file => file.filename);

  core.debug('found changed files:');
  for (const file of changedFiles) {
    core.debug('  ' + file);
  }

  return {changedFiles, filesByPath};
};
