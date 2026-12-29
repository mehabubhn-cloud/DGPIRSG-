/* ==========================================================================
   My Applications settings and the clearly labelled examples.
   ========================================================================== */
/* where your notice details page lives: change it if yours is somewhere else */
export const NOTICE_PAGE = "../../HTML/newsAndNoticePage/noticeDetails.html";
export const NOTICE_LIST = "../../HTML/newsAndNoticePage/newsAndNotice.html";

/* the answers an admin will be able to give later */
export const STATUS = {
  waiting: {
    label: "Waiting",
    text: "Sent. The organisers have not answered yet.",
    step: 1,
  },
  accepted: {
    label: "Accepted",
    text: "You have a place. Check the notice for the time and what to bring.",
    step: 3,
  },
  declined: {
    label: "Not selected",
    text: "No place this time. It is not a mark against you.",
    step: 3,
  },
};

export const EXAMPLES = [
  {
    title: "Example: Tree planting day",
    when: "a Friday morning",
    where: "DPI campus",
    status: "accepted",
  },
  {
    title: "Example: First aid workshop",
    when: "a Saturday",
    where: "Room 204",
    status: "waiting",
  },
  {
    title: "Example: Regional Rover camp",
    when: "three days",
    where: "Gazipur",
    status: "declined",
  },
];
