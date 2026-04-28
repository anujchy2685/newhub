import List "mo:core/List";
import Runtime "mo:core/Runtime";
import AccessControl "mo:caffeineai-authorization/access-control";
import Common "../types/common";
import ActivityTypes "../types/activity";
import ActivityLib "../lib/activity";

mixin (
  accessControlState : AccessControl.AccessControlState,
  activityLog : List.List<ActivityTypes.ActivityRecord>,
  activityCounter : List.List<Nat>,
) {
  public query ({ caller }) func getActivityLog(
    filter : ActivityTypes.ActivityFilter,
    offset : Nat,
    limit : Nat,
  ) : async Common.PaginatedResult<ActivityTypes.ActivityRecord> {
    if (not AccessControl.hasPermission(accessControlState, caller, #user)) {
      Runtime.trap("Unauthorized");
    };
    ActivityLib.getActivityLog(activityLog, filter, { offset; limit });
  };
};
