import { renderHeader } from "./component/header.js";
import { renderFooter } from "./component/footer.js";
import { initHeroCarousel } from "./homePage/heroCarasole.js";

import { members } from "../data/memberData.js";

import {
  initializeMembers,
  initStickyLayout,
  initHeaderSearch,
} from "./homePage/home.js";

import { initHomeEffects } from "./homePage/homeEffects.js";

renderHeader("#mainHeader");
renderFooter("#mainFooter");

initHeroCarousel();

// Initialize member directory
initializeMembers(members);

// Header + subunit nav are both sticky: measure them for the CSS offsets
initStickyLayout();

// Small suggestion dropdown under the header search box
// (needs the header to be rendered first)
initHeaderSearch();

// 3D, scroll and interactive zones
initHomeEffects(members);
