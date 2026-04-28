import Map "mo:core/Map";
import List "mo:core/List";
import Time "mo:core/Time";
import Principal "mo:core/Principal";
import Common "../types/common";
import UserTypes "../types/users";

module {
  public func registerUser(
    profiles : Map.Map<Principal, UserTypes.UserProfile>,
    caller : Principal,
    name : Text,
    email : Text,
    role : UserTypes.UserRole,
  ) : () {
    let now = Time.now();
    let profile : UserTypes.UserProfile = {
      id = caller;
      name;
      email;
      role;
      joinDate = now;
    };
    profiles.add(caller, profile);
  };

  public func getProfile(
    profiles : Map.Map<Principal, UserTypes.UserProfile>,
    userId : Principal,
  ) : ?UserTypes.UserProfile {
    profiles.get(userId);
  };

  public func listUsers(
    profiles : Map.Map<Principal, UserTypes.UserProfile>,
    pagination : Common.PaginationParams,
  ) : Common.PaginatedResult<UserTypes.UserProfile> {
    let all = List.fromIter<UserTypes.UserProfile>(profiles.values());
    let total = all.size();
    let items = all.sliceToArray(pagination.offset, pagination.offset + pagination.limit);
    { items; total; offset = pagination.offset; limit = pagination.limit };
  };

  public func changeRole(
    profiles : Map.Map<Principal, UserTypes.UserProfile>,
    targetUser : Principal,
    newRole : UserTypes.UserRole,
  ) : () {
    switch (profiles.get(targetUser)) {
      case (?existing) {
        profiles.add(targetUser, { existing with role = newRole });
      };
      case null {};
    };
  };

  public func removeUser(
    profiles : Map.Map<Principal, UserTypes.UserProfile>,
    userId : Principal,
  ) : () {
    profiles.remove(userId);
  };

  public func saveInvite(
    invites : Map.Map<Text, UserTypes.InviteRecord>,
    email : Text,
    role : UserTypes.UserRole,
    now : Common.Timestamp,
  ) : () {
    let invite : UserTypes.InviteRecord = { email; role; createdAt = now };
    invites.add(email, invite);
  };

  public func listInvites(
    invites : Map.Map<Text, UserTypes.InviteRecord>,
  ) : [UserTypes.InviteRecord] {
    List.fromIter<UserTypes.InviteRecord>(invites.values()).toArray();
  };
};
