import { servicesData } from './services';

// Helper to generate a default contract for a service
const generateContract = (service, index) => ({
    id: index + 100,
    title: `${service.name} Service Agreement`,
    clientName: 'Client User',
    type: service.category,
    status: 'PENDING',
    endDate: '2026-12-31',
    price: service.price.replace(/[^0-9.]/g, '') || '0.00',
    content: `SERVICE AGREEMENT FOR ${service.name.toUpperCase()}

1. SCOPE OF WORK
   The Service Provider agrees to perform the following services:
   - ${service.name}
   - Standard safety inspection
   - Performance optimization

2. WARRANTY
   All labor performed by the Service Provider is warranted for a period of 90 days from the date of completion. Parts used are subject to the manufacturer's warranty.

3. TERMS OF PAYMENT
   Payment is due immediately upon completion of the service. Late payments may be subject to a 5% interest charge per month.

4. CANCELLATION POLICY
   Cancellations made less than 24 hours before the scheduled service time may incur a cancellation fee of XAF 50.00.

5. LIABILITY
   The Service Provider shall not be liable for any pre-existing damages or issues unrelated to the specific service performed.

ACCEPTED AND AGREED:
__________________________
Client Signature`
});

// Generate default contracts for all services
const defaultServiceContracts = servicesData.map((service, index) => generateContract(service, index));

export const contractsData = [
    {
        id: 1,
        title: 'Gold Maintenance Plan',
        clientName: 'Generic Corp',
        type: 'Preventive',
        status: 'ACTIVE',
        endDate: '2026-12-31',
        price: '2500.00',
        content: `PREVENTIVE MAINTENANCE AGREEMENT (GOLD TIER)

1. TERM AND TERMINATION
   This Agreement shall commence on January 1, 2026 and continue through December 31, 2026. This Agreement may be terminated by either party with 30 days written notice.

2. INCLUDED SERVICES
   The Client is entitled to the following under the Gold Tier plan:
   - Quarterly system inspections (Spring/Summer/Fall/Winter)
   - Free replacement of standard air filters (MERV 8 or equivalent)
   - Priority scheduling for emergency repairs (within 24 hours)
   - 15% discount on all replacement parts and labor for non-maintenance repairs
   - Annual comprehensive chemical cleaning of evaporator coils

3. EXCLUSIONS
   This agreement does not cover:
   - Major component replacement (compressors, heat exchangers) unless specified
   - Repairs necessitated by acts of God, vandalism, or unauthorized tampering
   - Upgrades or modifications to existing systems

4. ACCESS
   The Client agrees to provide safe and reasonable access to all equipment covered under this Agreement during normal business hours.

5. PAYMENT TERMS
   The annual fee of XAF 2,500.00 is payable in full upon signing or in agreed-upon quarterly installments.

IN WITNESS WHEREOF, the parties have executed this Agreement on the date first above written.`
    },
    {
        id: 2,
        title: 'Emergency Response Addendum',
        clientName: 'Generic Corp',
        type: 'Emergency',
        status: 'PENDING',
        endDate: '2026-06-30',
        price: '750.00',
        content: `EMERGENCY RESPONSE SERVICE LEVEL AGREEMENT (SLA)

This Addendum serves as an extension to the Master Service Agreement.

1. CRITICAL RESPONSE TIME
   The Service Provider guarantees an on-site response time of less than 4 hours for all "Critical System Failures" reported between 8:00 AM and 8:00 PM, 7 days a week.

2. DEFINITION OF CRITICAL FAILURE
   A Critical System Failure is defined as:
   - Total loss of cooling in server rooms
   - Refrigerant leaks posing immediate health hazards
   - Electrical faults preventing system operation

3. COVERAGE
   This addendum includes labor costs for holiday and weekend emergency call-outs. Parts are billed separately at standard rates unless covered by a separate warranty.

4. FAILURE TO PERFORM
   If the Service Provider fails to meet the 4-hour response window, a credit of 20% of the monthly addendum fee will be issued for that month.

ACCEPTED BY:
__________________________
Authorized Representative`
    },
    ...defaultServiceContracts
];
