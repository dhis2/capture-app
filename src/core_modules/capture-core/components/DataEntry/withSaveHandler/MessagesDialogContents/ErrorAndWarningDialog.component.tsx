import * as React from 'react';
import { withStyles, WithStyles } from 'capture-core-utils/styles';
import i18n from '@dhis2/d2-i18n';
import { Button, ModalTitle, ModalContent, ModalActions } from '@dhis2/ui';

const getStyles = (theme: any) => ({
    errors: {
        border: `1px solid ${theme.palette.grey.light}`,
        borderRadius: theme.typography.pxToRem(4),
        padding: 5,
    },
    warningsLabel: {
        paddingTop: 20,
    },
    warnings: {
        border: `1px solid ${theme.palette.grey.light}`,
        borderRadius: theme.typography.pxToRem(4),
        padding: 5,
    },
    button: {
        marginInlineStart: 8,
    },
});

type Props = {
    errors: Array<{key: string, name: string, error: string }>;
    warnings: Array<{key: string, name: string, warning: string }>;
    onSave: () => void;
    onAbort: () => void;
    saveEnabled: boolean;
};

class ErrorAndWarningDialogPlain extends React.Component<Props & WithStyles<typeof getStyles>> {
    static getItemWithName(name: string, message: string) {
        return (
            <React.Fragment>
                {name}: {message}
            </React.Fragment>
        );
    }

    static getItemWithoutName(message: string) {
        return (
            <React.Fragment>
                {message}
            </React.Fragment>
        );
    }
    getContents(): React.ReactNode {
        const { warnings, errors, classes } = this.props;

        const warningElements = warnings
            .map(warningData => (
                <li
                    key={warningData.key}
                >
                    {warningData.name ?
                        ErrorAndWarningDialogPlain.getItemWithName(warningData.name, warningData.warning) :
                        ErrorAndWarningDialogPlain.getItemWithoutName(warningData.warning)
                    }
                </li>
            ));

        const errorElements = errors
            .map(errorData => (
                <li
                    key={errorData.key}
                >
                    {errorData.name ?
                        ErrorAndWarningDialogPlain.getItemWithName(errorData.name, errorData.error) :
                        ErrorAndWarningDialogPlain.getItemWithoutName(errorData.error)
                    }
                </li>
            ));

        return (
            <div>
                <div>
                    {errorElements.length > 1 ?
                        i18n.t('The following errors were found{{escape}}', { escape: ':' }) :
                        i18n.t('The following error was found{{escape}}', { escape: ':' })
                    }
                </div>
                <div
                    className={classes.errors}
                >
                    {errorElements}
                </div>
                <div
                    className={classes.warningsLabel}
                >
                    {warningElements.length > 1 ?
                        i18n.t('The following warnings were found{{escape}}', { escape: ':' }) :
                        i18n.t('The following warning was found{{escape}}', { escape: ':' })
                    }
                </div>
                <div
                    className={classes.warnings}
                >
                    {warningElements}
                </div>
            </div>
        );
    }

    getButtons() {
        const { onAbort, onSave, saveEnabled, classes } = this.props;

        return (
            <div style={{ margin: '0 20px 12px 20px' }}>
                <Button onClick={onAbort} color="primary">
                    {i18n.t('Back to form')}
                </Button>
                {saveEnabled ? (
                    <Button
                        onClick={onSave}
                        primary
                        initialFocus
                        className={classes.button}
                    >
                        {i18n.t('Save anyway')}
                    </Button>) : null
                }
            </div>
        );
    }

    render() {
        return (
            <React.Fragment>
                <ModalTitle>
                    {i18n.t('Validation errors and warnings')}
                </ModalTitle>
                <ModalContent>
                    {this.getContents()}
                </ModalContent>
                <ModalActions>
                    {this.getButtons()}
                </ModalActions>
            </React.Fragment>
        );
    }
}

export const ErrorAndWarningDialog = withStyles(getStyles)(ErrorAndWarningDialogPlain);
