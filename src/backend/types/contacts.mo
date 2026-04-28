import Common "common";

module {
  public type Contact = {
    id : Common.EntityId;
    name : Text;
    email : Text;
    phone : Text;
    company : Text;
    address : Text;
    notes : Text;
    linkedLeadId : ?Common.EntityId;
    owner : Common.UserId;
    createdAt : Common.Timestamp;
    updatedAt : Common.Timestamp;
  };

  public type ContactFilter = {
    owner : ?Common.UserId;
    company : ?Text;
  };
};
