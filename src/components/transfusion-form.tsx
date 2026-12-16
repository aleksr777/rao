import { ComponentRequest } from './blood-requests/component-request';
import { IndividualSelectionDirection } from './blood-requests/individual-selection-direction';
import type { TransfusionPage } from './site-navigation/form-pages';
import { TransfusionProtocol } from './transfusion-protocol/transfusion-protocol';
import { TransfusionRegistration } from './transfusion-registration/transfusion-registration';
import '../styles/transfusion-paper.css';

const forms = {
  protocol: TransfusionProtocol,
  registration: TransfusionRegistration,
  'component-request': ComponentRequest,
  'summary-request': IndividualSelectionDirection,
} satisfies Record<TransfusionPage, React.ComponentType>;

const TransfusionForm = ({ page }: { page: TransfusionPage }) => {
  const Form = forms[page];
  return <Form />;
};

export default TransfusionForm;
