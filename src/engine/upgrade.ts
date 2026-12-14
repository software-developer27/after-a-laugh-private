// Schema upgrades for stored data and imported backups. Version 1 is the first; add steps here.
import { SCHEMA_VERSION, emptyData, storeNames, type Data } from './types';

export function upgrade(data: Partial<Data>, fromVersion: number): Data {
  let d: any = { ...emptyData(), ...data };
  for (const n of storeNames) if (!Array.isArray(d[n])) d[n] = [];
  // if (fromVersion < 2) { ... }
  void fromVersion;
  return d as Data;
}
export { SCHEMA_VERSION };
