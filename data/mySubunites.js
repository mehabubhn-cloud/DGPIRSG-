import { privateProfileData } from "./privetProfileData.js";

import { getSubunitByCode, getSubunitMembers } from "./subUniteData.js";

// Get the current user's subunit code
const subunitCode = privateProfileData?.roverInfo?.subunit;

// Find the user's subunit
export const mySubunit = subunitCode ? getSubunitByCode(subunitCode) : null;

// Get all members of the user's subunit
export const mySubunitMembers = subunitCode
  ? getSubunitMembers(subunitCode)
  : [];

// Get subunit statistics
export const mySubunitStats = mySubunit?.statistics || null;

// Check whether the current user belongs to a subunit
export const hasSubunit = Boolean(mySubunit);
