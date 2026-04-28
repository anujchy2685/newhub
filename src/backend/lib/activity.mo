import List "mo:core/List";
import Principal "mo:core/Principal";
import Common "../types/common";
import ActivityTypes "../types/activity";

module {
  public func logActivity(
    activityLog : List.List<ActivityTypes.ActivityRecord>,
    counter : List.List<Nat>,
    action : Text,
    entityType : ActivityTypes.EntityType,
    entityId : Nat,
    userId : Principal,
    now : Common.Timestamp,
  ) : ActivityTypes.ActivityRecord {
    let id = counter.at(0);
    counter.put(0, id + 1);
    let record : ActivityTypes.ActivityRecord = {
      id;
      action;
      entityType;
      entityId;
      userId;
      timestamp = now;
    };
    activityLog.add(record);
    record;
  };

  public func getActivityLog(
    activityLog : List.List<ActivityTypes.ActivityRecord>,
    filter : ActivityTypes.ActivityFilter,
    pagination : Common.PaginationParams,
  ) : Common.PaginatedResult<ActivityTypes.ActivityRecord> {
    let filtered = activityLog.filter(func(record) {
      let entityTypeMatch = switch (filter.entityType) {
        case (?et) { et == record.entityType };
        case null { true };
      };
      let userIdMatch = switch (filter.userId) {
        case (?uid) { Principal.equal(uid, record.userId) };
        case null { true };
      };
      entityTypeMatch and userIdMatch;
    });
    let total = filtered.size();
    let items = filtered.sliceToArray(pagination.offset, pagination.offset + pagination.limit);
    { items; total; offset = pagination.offset; limit = pagination.limit };
  };
};
