import Map "mo:core/Map";
import List "mo:core/List";
import Time "mo:core/Time";
import Principal "mo:core/Principal";
import Runtime "mo:core/Runtime";
import AccessControl "mo:caffeineai-authorization/access-control";
import Common "../types/common";
import UserTypes "../types/users";
import UsersLib "../lib/users";

mixin (
  accessControlState : AccessControl.AccessControlState,
  userProfiles : Map.Map<Principal, UserTypes.UserProfile>,
  userInvites : Map.Map<Text, UserTypes.InviteRecord>,
) {
  public query ({ caller }) func getCallerUserProfile() : async ?UserTypes.UserProfile {
    if (not AccessControl.hasPermission(accessControlState, caller, #user)) {
      Runtime.trap("Unauthorized");
    };
    UsersLib.getProfile(userProfiles, caller);
  };

  public shared ({ caller }) func saveCallerUserProfile(name : Text, email : Text) : async () {
    if (not AccessControl.hasPermission(accessControlState, caller, #user)) {
      Runtime.trap("Unauthorized");
    };
    let role : UserTypes.UserRole = if (AccessControl.isAdmin(accessControlState, caller)) #admin else #user;
    UsersLib.registerUser(userProfiles, caller, name, email, role);
  };

  public query ({ caller }) func getUserProfile(userId : Principal) : async ?UserTypes.UserProfile {
    if (not AccessControl.hasPermission(accessControlState, caller, #user)) {
      Runtime.trap("Unauthorized");
    };
    if (not Principal.equal(caller, userId) and not AccessControl.isAdmin(accessControlState, caller)) {
      Runtime.trap("Unauthorized: Can only view your own profile");
    };
    UsersLib.getProfile(userProfiles, userId);
  };

  public query ({ caller }) func listUsers(offset : Nat, limit : Nat) : async Common.PaginatedResult<UserTypes.UserProfile> {
    if (not AccessControl.hasPermission(accessControlState, caller, #admin)) {
      Runtime.trap("Unauthorized: Admins only");
    };
    UsersLib.listUsers(userProfiles, { offset; limit });
  };

  public shared ({ caller }) func changeUserRole(targetUser : Principal, newRole : UserTypes.UserRole) : async () {
    if (not AccessControl.hasPermission(accessControlState, caller, #admin)) {
      Runtime.trap("Unauthorized: Admins only");
    };
    UsersLib.changeRole(userProfiles, targetUser, newRole);
    let acRole = switch (newRole) {
      case (#admin) { #admin };
      case (#user) { #user };
    };
    AccessControl.assignRole(accessControlState, caller, targetUser, acRole);
  };

  public shared ({ caller }) func removeUser(userId : Principal) : async () {
    if (not AccessControl.hasPermission(accessControlState, caller, #admin)) {
      Runtime.trap("Unauthorized: Admins only");
    };
    UsersLib.removeUser(userProfiles, userId);
  };

  public shared ({ caller }) func inviteUser(email : Text, role : UserTypes.UserRole) : async () {
    if (not AccessControl.hasPermission(accessControlState, caller, #admin)) {
      Runtime.trap("Unauthorized: Admins only");
    };
    UsersLib.saveInvite(userInvites, email, role, Time.now());
  };

  public query ({ caller }) func getTeamMembers() : async [UserTypes.UserProfile] {
    if (not AccessControl.hasPermission(accessControlState, caller, #user)) {
      Runtime.trap("Unauthorized");
    };
    let result = UsersLib.listUsers(userProfiles, { offset = 0; limit = 10000 });
    result.items;
  };
};
