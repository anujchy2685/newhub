import Common "common";

module {
  public type EntityType = { #lead; #contact; #task; #user };

  public type ActivityRecord = {
    id : Common.EntityId;
    action : Text;
    entityType : EntityType;
    entityId : Common.EntityId;
    userId : Common.UserId;
    timestamp : Common.Timestamp;
  };

  public type ActivityFilter = {
    entityType : ?EntityType;
    userId : ?Common.UserId;
  };
};
