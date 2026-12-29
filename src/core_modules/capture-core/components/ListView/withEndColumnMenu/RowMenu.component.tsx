import React, { useState, useRef } from 'react';
import { IconButton } from 'capture-ui';
import { MenuItem, Layer, Popper, IconMore24, FlyoutMenu } from '@dhis2/ui';
import { isLangRtl } from '../../../utils/rtl';
import type { Props } from './rowMenu.types';
import { ConditionalTooltip } from '../../Tooltips/ConditionalTooltip';

export const RowMenu = (props: Props) => {
    const { customRowMenuContents = [], row } = props;

    const anchorRef = useRef<HTMLDivElement>(null);
    const [actionsIsOpen, setActionsIsOpen] = useState(false);

    const toggle = () => {
        setActionsIsOpen(prev => !prev);
    };

    const isHidden = content => typeof content.hidden === 'function' && content.hidden(row);

    const renderMenuItems = () => customRowMenuContents.filter(content => !isHidden(content)).map((content) => {
        const tooltipContent = typeof content.tooltipContent === 'function'
            ? content.tooltipContent(row)
            : null;

        const tooltipEnabled = typeof content.tooltipEnabled === 'function'
            ? content.tooltipEnabled(row)
            : false;

        const isDisabled = typeof content.disabled === 'function'
            ? content.disabled(row)
            : false;

        const label = typeof content.label === 'function'
            ? content.label(row)
            : content.label;

        const icon = typeof content.icon === 'function'
            ? content.icon(row)
            : content.icon;

        return (
            <ConditionalTooltip
                key={content.key}
                content={tooltipContent}
                enabled={!!tooltipEnabled}
            >
                <MenuItem
                    key={content.key}
                    data-test={`menu-item-${content.key}`}
                    onClick={() => {
                        const handler = content.clickHandler;
                        if (typeof handler === 'function') {
                            setActionsIsOpen(false);
                            handler(row);
                        }
                    }}
                    disabled={!content.clickHandler || !!isDisabled}
                    label={label}
                    icon={icon}
                    suffix=""
                />
            </ConditionalTooltip>
        );
    });

    return (
        <div ref={anchorRef} style={{ display: 'inline-block', position: 'relative' }}>
            <IconButton
                onClick={toggle}
                data-test="row-menu-toggle"
            >
                <IconMore24 />
            </IconButton>
            {actionsIsOpen && anchorRef.current && (
                <Layer onBackdropClick={() => setActionsIsOpen(false)}>
                    <Popper
                        placement={isLangRtl() ? 'left' : 'right'}
                        reference={anchorRef.current}
                        data-test="row-menu-popper"
                    >
                        <FlyoutMenu>
                            {renderMenuItems()}
                        </FlyoutMenu>
                    </Popper>
                </Layer>
            )}
        </div>
    );
};
