import { useEffect, useRef, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { getApplicableRuleEffectsForTrackerProgram } from '../../../../../rules';
import type { TrackerProgram } from '../../../../../metaData';
import { setEnrollmentRuleEffects } from '../enrollment.actions';
import { useAttributeValuesForRules, useEnrollmentData, useEventsData } from './rulesExecutionData';
import type { AttributeValue, EnrollmentData } from '../useCommonEnrollmentDomainData';

type Input = {
    enrollmentId?: string;
    orgUnit?: any;
    program: TrackerProgram;
    apiEnrollment?: EnrollmentData;
    apiAttributeValues?: Array<AttributeValue>;
};

export const useEnrollmentScopeRuleEffects = ({
    enrollmentId,
    orgUnit,
    program,
    apiEnrollment,
    apiAttributeValues,
}: Input): boolean => {
    const dispatch = useDispatch();
    const domainAligned = useSelector(({ enrollmentDomain }: any) =>
        Boolean(enrollmentId) && enrollmentDomain?.enrollmentId === enrollmentId);
    const hasFreshEffectsOnMount = useSelector(({ enrollmentDomain }: any) =>
        Boolean(enrollmentDomain?.enrollmentPageStatus) &&
        enrollmentDomain.enrollmentId === enrollmentId &&
        enrollmentDomain.ruleEffects != null,
    );
    const shouldSkipInitialRun = useRef(hasFreshEffectsOnMount);
    const [rulesReady, setRulesReady] = useState(shouldSkipInitialRun.current);
    const attributeValues = useAttributeValuesForRules(program, apiAttributeValues);
    const enrollmentData = useEnrollmentData(apiEnrollment);
    const otherEvents = useEventsData(apiEnrollment, program);

    useEffect(() => {
        if (!domainAligned || !orgUnit || !attributeValues || !enrollmentData || !otherEvents) {
            setRulesReady(false);
            return;
        }
        if (shouldSkipInitialRun.current) {
            shouldSkipInitialRun.current = false;
            return;
        }
        const effects = getApplicableRuleEffectsForTrackerProgram({
            program,
            orgUnit,
            otherEvents,
            attributeValues,
            enrollmentData,
        });
        dispatch(setEnrollmentRuleEffects(effects));
        setRulesReady(true);
    }, [dispatch, setRulesReady, domainAligned, attributeValues, enrollmentData, orgUnit, otherEvents, program]);

    return rulesReady;
};
