import { CollectionEntry } from './collection-entry.model';

export interface BranchCollectionsResponse {
  branchId: number;
  date: string;
  totalCollection: number;
  collections: CollectionEntry[];
}
