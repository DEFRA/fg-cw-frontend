import { createAll } from "govuk-frontend";

import { CopyToClipboard } from "../../common/components/copy-to-clipboard/copy-to-clipboard.js";
import { ExpandableText } from "../../common/components/expandable-text/expandable-text.js";
import { enhanceAutocompletes } from "./autocomplete.js";

createAll(ExpandableText);
createAll(CopyToClipboard);
enhanceAutocompletes();
