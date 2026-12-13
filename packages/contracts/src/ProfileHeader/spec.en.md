---
props:
  kind: What the header introduces. `person` (default) is a member, `entity` is something that is not a person, such as a family album or a vendor
  name: Name (a person's full name)
  nameEn: Name in English
  nameHanja: Name in Hanja
  src: Photo or cover image URL
  icon: Icon for an entity's mark when there is no image. Without it, the first letter of the name
  description: Second line, such as the kind and size of an entity. Without it, a person's department, role, title and grade
  badges: Status badges next to the name (`label` and an optional `tone`), after the employment status
  department: Department or team
  role: Role, such as team lead
  position: Title
  grade: Grade. Shown once when it equals the title
  status: Employment status as a Badge (`active`, `leave`, `leaving`, `resigned`)
  presence: Today's work status
  employeeNo: Employee number
  hireDate: Hire date (YYYY-MM-DD). Also shows the tenure
  employmentType: Employment type
  today: Date used to count tenure (defaults to today)
  facts: More summary items after the built-in ones. Entities put the creation date and plan here
  actions: Actions on the right (edit, appointment, certificate)
  headingLevel: Heading level of the name (2 by default, 1 at the top of a screen)
examples:
  Member: Member detail — Name, employment status and today's status, department line, then employee number, hire date, tenure and employment type.
  OnLeave: Fixed-term member on leave — One Badge for status, extra summary items through `facts`.
  Entity: Something that is not a person — The header of a family album. The mark is an icon, the second line is `description`, the status is `badges`, and the creation date and plan are `facts`.
  Vendor: Vendor — Without an icon the mark is the first letter of the name. A status badge shows a vendor on hold.
---
# ProfileHeader
## Purpose
Use it at the top of a member detail screen or drawer to introduce one person. It puts a large avatar, a bold name, employment status, a department line, a summary (employee number, hire date, tenure, employment type) and actions on the right (edit, appointment, certificate) in one band. Entities that are not people, such as a family album, a vendor or a store, use the same layout with `kind="entity"` (PR-66). Use PersonLabel in list cells and PageHeader for the screen title and location.
## Anatomy
avatar (64, 48 on phones. An entity gets a mark with the same rounded square and name color: cover image, then icon (`size.avatar-32`, `size.icon-24` on phones), then the first letter of the name) · name (heading `type.h1` 700) · alt (Hanja and English names, `fg.tertiary`) · status (Badge sm) · badges (Badge sm, status tones) · presence (StatusDot sm) · meta (second line, `fg.secondary`: `description`, or else department, role, title and grade) · facts (`<dl>`, gray labels and 500 values, thin dividers between items; when the row wraps, the first item of each line starts at the left edge with no divider) · actions.
## Props
Generated from the contract.
## Variants
kind person (default) · entity (not a person, PR-66). status active · on leave · leaving · resigned (Badge tones from `EMPLOYMENT_STATUS_TONES`). `facts` adds items, such as a return date or a contract end date, or for an entity the creation date, plan and payment terms.
## States
default.
## Behavior
Tenure counts full years and months from `hireDate` to `today` (`serviceLength`), for example `3년 11개월`. The grade appears once when it equals the title. With `description` the second line is that text, for people too. `badges` follow the name in order after `status`. Without a tone they are neutral. On phones (under 640), actions move to their own row.

Entities (`kind="entity"`, PR-66): the mark is `src` (cover image), then `icon`, then the first letter of the name (`entityMonogram`, uppercase for Latin letters). The person initials rule (the given name without the surname) does not apply. When the image fails to load, the mark falls back to the icon or the first letter. The background and text color come from the name, like an avatar (`avatarTone`). Person-only props (employee number, hire date, employment type, presence and employment status) are not used. Summary items such as the creation date and plan go in `facts`, and statuses go in `badges`.
## Accessibility
The name is a heading (`headingLevel`, h2 by default, 1 at the top of a screen). The avatar and the entity mark are decorative (the name is right next to them). The summary is a `<dl>` with label and value pairs.
## Density
`space.20` between avatar and body, `space.12` above the summary. The size does not change with density.
## Platform differences
Native puts the actions on their own row.
## Avoid
Colored banners per status. A colored stripe left of the name. Summary numbers inside pills (D-56, D-57). Code review checks these.
## Stories
Member · OnLeave · Entity (family album with an icon mark) · Vendor (vendor with a letter mark).
## References
PersonLabel, HrRecord, Badge, PageHeader. PR-66 (family album detail in the service admin).
