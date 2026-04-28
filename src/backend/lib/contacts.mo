import Map "mo:core/Map";
import List "mo:core/List";
import Principal "mo:core/Principal";
import Common "../types/common";
import ContactTypes "../types/contacts";

module {
  public func createContact(
    contacts : Map.Map<Nat, ContactTypes.Contact>,
    counter : List.List<Nat>,
    caller : Principal,
    name : Text,
    email : Text,
    phone : Text,
    company : Text,
    address : Text,
    notes : Text,
    linkedLeadId : ?Nat,
    now : Common.Timestamp,
  ) : ContactTypes.Contact {
    let id = counter.at(0);
    counter.put(0, id + 1);
    let contact : ContactTypes.Contact = {
      id;
      name;
      email;
      phone;
      company;
      address;
      notes;
      linkedLeadId;
      owner = caller;
      createdAt = now;
      updatedAt = now;
    };
    contacts.add(id, contact);
    contact;
  };

  public func getContact(
    contacts : Map.Map<Nat, ContactTypes.Contact>,
    id : Nat,
  ) : ?ContactTypes.Contact {
    contacts.get(id);
  };

  public func getContacts(
    contacts : Map.Map<Nat, ContactTypes.Contact>,
    caller : Principal,
    isAdmin : Bool,
    filter : ContactTypes.ContactFilter,
    pagination : Common.PaginationParams,
  ) : Common.PaginatedResult<ContactTypes.Contact> {
    let filtered = List.fromIter<ContactTypes.Contact>(contacts.values()).filter(func(contact) {
      let ownerMatch = if (isAdmin) true else Principal.equal(contact.owner, caller);
      let filterOwnerMatch = switch (filter.owner) {
        case (?o) { Principal.equal(o, contact.owner) };
        case null { true };
      };
      let companyMatch = switch (filter.company) {
        case (?c) { c == contact.company };
        case null { true };
      };
      ownerMatch and filterOwnerMatch and companyMatch;
    });
    let total = filtered.size();
    let items = filtered.sliceToArray(pagination.offset, pagination.offset + pagination.limit);
    { items; total; offset = pagination.offset; limit = pagination.limit };
  };

  public func updateContact(
    contacts : Map.Map<Nat, ContactTypes.Contact>,
    id : Nat,
    caller : Principal,
    isAdmin : Bool,
    name : Text,
    email : Text,
    phone : Text,
    company : Text,
    address : Text,
    notes : Text,
    linkedLeadId : ?Nat,
    now : Common.Timestamp,
  ) : ?ContactTypes.Contact {
    switch (contacts.get(id)) {
      case (?existing) {
        if (not isAdmin and not Principal.equal(existing.owner, caller)) {
          return null;
        };
        let updated : ContactTypes.Contact = {
          existing with
          name;
          email;
          phone;
          company;
          address;
          notes;
          linkedLeadId;
          updatedAt = now;
        };
        contacts.add(id, updated);
        ?updated;
      };
      case null { null };
    };
  };

  public func deleteContact(
    contacts : Map.Map<Nat, ContactTypes.Contact>,
    id : Nat,
    caller : Principal,
    isAdmin : Bool,
  ) : Bool {
    switch (contacts.get(id)) {
      case (?existing) {
        if (not isAdmin and not Principal.equal(existing.owner, caller)) {
          return false;
        };
        contacts.remove(id);
        true;
      };
      case null { false };
    };
  };
};
