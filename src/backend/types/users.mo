import Common "common";

module {
  public type UserId = Common.UserId;

  public type UserRole = { #admin; #user };

  public type UserProfile = {
    id : UserId;
    name : Text;
    email : Text;
    role : UserRole;
    joinDate : Common.Timestamp;
  };

  public type InviteRecord = {
    email : Text;
    role : UserRole;
    createdAt : Common.Timestamp;
  };
};
