import Map "mo:core/Map";
import List "mo:core/List";
import Time "mo:core/Time";
import Principal "mo:core/Principal";
import Runtime "mo:core/Runtime";
import AccessControl "mo:caffeineai-authorization/access-control";
import Common "../types/common";
import ContactTypes "../types/contacts";
import ActivityTypes "../types/activity";
import ContactsLib "../lib/contacts";
import ActivityLib "../lib/activity";

mixin (
  accessControlState : AccessControl.AccessControlState,
  contacts : Map.Map<Nat, ContactTypes.Contact>,
  contactCounter : List.List<Nat>,
  activityLog : List.List<ActivityTypes.ActivityRecord>,
  activityCounter : List.List<Nat>,
) {
  public shared ({ caller }) func createContact(
    name : Text,
    email : Text,
    phone : Text,
    company : Text,
    address : Text,
    notes : Text,
    linkedLeadId : ?Nat,
  ) : async ContactTypes.Contact {
    if (not AccessControl.hasPermission(accessControlState, caller, #user)) {
      Runtime.trap("Unauthorized");
    };
    let now = Time.now();
    let contact = ContactsLib.createContact(contacts, contactCounter, caller, name, email, phone, company, address, notes, linkedLeadId, now);
    ignore ActivityLib.logActivity(activityLog, activityCounter, "create", #contact, contact.id, caller, now);
    contact;
  };

  public query ({ caller }) func getContact(id : Nat) : async ?ContactTypes.Contact {
    if (not AccessControl.hasPermission(accessControlState, caller, #user)) {
      Runtime.trap("Unauthorized");
    };
    let isAdmin = AccessControl.isAdmin(accessControlState, caller);
    switch (ContactsLib.getContact(contacts, id)) {
      case (?contact) {
        if (isAdmin or Principal.equal(contact.owner, caller)) { ?contact } else { null };
      };
      case null { null };
    };
  };

  public query ({ caller }) func getContacts(
    filter : ContactTypes.ContactFilter,
    offset : Nat,
    limit : Nat,
  ) : async Common.PaginatedResult<ContactTypes.Contact> {
    if (not AccessControl.hasPermission(accessControlState, caller, #user)) {
      Runtime.trap("Unauthorized");
    };
    let isAdmin = AccessControl.isAdmin(accessControlState, caller);
    ContactsLib.getContacts(contacts, caller, isAdmin, filter, { offset; limit });
  };

  public shared ({ caller }) func updateContact(
    id : Nat,
    name : Text,
    email : Text,
    phone : Text,
    company : Text,
    address : Text,
    notes : Text,
    linkedLeadId : ?Nat,
  ) : async ?ContactTypes.Contact {
    if (not AccessControl.hasPermission(accessControlState, caller, #user)) {
      Runtime.trap("Unauthorized");
    };
    let now = Time.now();
    let isAdmin = AccessControl.isAdmin(accessControlState, caller);
    let result = ContactsLib.updateContact(contacts, id, caller, isAdmin, name, email, phone, company, address, notes, linkedLeadId, now);
    switch (result) {
      case (?_) { ignore ActivityLib.logActivity(activityLog, activityCounter, "update", #contact, id, caller, now) };
      case null {};
    };
    result;
  };

  public shared ({ caller }) func deleteContact(id : Nat) : async Bool {
    if (not AccessControl.hasPermission(accessControlState, caller, #user)) {
      Runtime.trap("Unauthorized");
    };
    let now = Time.now();
    let isAdmin = AccessControl.isAdmin(accessControlState, caller);
    let deleted = ContactsLib.deleteContact(contacts, id, caller, isAdmin);
    if (deleted) {
      ignore ActivityLib.logActivity(activityLog, activityCounter, "delete", #contact, id, caller, now);
    };
    deleted;
  };
};
