// The repository is canonical. This wrapper adds generated guidance to each
// planning request, without changing its saved user-authored instructions.
import {invinciblePlannerDirection} from './adichimp-context.js?v=2026121902';

export function withMotionDefaults(instructions=''){
 const explicit=String(instructions??'').trim();
 if(explicit.includes('INVINCIBLE STANDING MOTION DEFAULTS'))return explicit;
 // Keep the user's explicit directions first, and never silently truncate them.
 // The UI allows 4000 chars; the current planner contract allows 12000.
 const combined=[explicit,invinciblePlannerDirection].filter(Boolean).join('\n\n');
 return combined.length<=12000?combined:explicit;
}
