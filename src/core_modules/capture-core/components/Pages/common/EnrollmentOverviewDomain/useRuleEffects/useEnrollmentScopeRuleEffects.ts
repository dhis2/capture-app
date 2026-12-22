import { useEffect, useRef } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { getApplicableRuleEffectsForTrackerProgram } from '../../../../../rules';
import type { TrackerProgram } from '../../../../../metaData';
import { setEnrollmentRuleEffects } from '../enrollment.actions';
import { useAttributeValuesForRules, useEnrollmentData, useEventsData } from './rulesExecutionData';
import type { AttributeValue, EnrollmentData } from '../useCommonEnrollmentDomainData';

let ruleEngineRun = 0;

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
    const rulesReady = useSelector(({ enrollmentDomain }: any) =>
        (domainAligned ? enrollmentDomain.ruleEffectsReady : false));
    const shouldSkipInitialRun = useRef(rulesReady);
    const attributeValues = useAttributeValuesForRules(program, apiAttributeValues);
    const enrollmentData = useEnrollmentData(apiEnrollment);
    const otherEvents = useEventsData(apiEnrollment, program);
    const ruleEngineRunRef = useRef(ruleEngineRun);

    useEffect(() => {
        if (!domainAligned || !orgUnit || !attributeValues || !enrollmentData || !otherEvents) return;
        if (shouldSkipInitialRun.current) {
            shouldSkipInitialRun.current = false;
            return;
        }
        if (ruleEngineRunRef.current === ruleEngineRun) {
            ruleEngineRun += 1;
            const effects = getApplicableRuleEffectsForTrackerProgram({
                program,
                orgUnit,
                otherEvents,
                attributeValues,
                enrollmentData,
            });
            dispatch(setEnrollmentRuleEffects(effects));
        }
        ruleEngineRunRef.current = ruleEngineRun;
    }, [dispatch, domainAligned, attributeValues, enrollmentData, orgUnit, otherEvents, program]);

    return rulesReady;
};
