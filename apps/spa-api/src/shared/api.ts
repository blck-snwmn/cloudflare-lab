export interface Item {
  id: number;
  name: string;
}

/**
 * Every response the Worker returns carries this header, so routing tests can
 * tell a Worker response from one served by the asset layer alone.
 */
export const HANDLED_BY_HEADER = "x-handled-by";
export const HANDLED_BY_WORKER = "worker";
