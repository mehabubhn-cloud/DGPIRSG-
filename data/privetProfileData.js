import { members } from "./memberData.js";

// Temporary logged-in member ID for frontend development
const currentMemberId = "DPI-R-0003";

// Find the current member
export const privateProfileData = members.find(
  (member) => member.id === currentMemberId,
);
