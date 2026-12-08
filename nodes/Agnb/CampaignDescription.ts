import type { INodeProperties } from 'n8n-workflow';

// R4b D1: add a person to a running open campaign (POST /v1/deployments/{id}/contacts).
export const campaignOperations: INodeProperties[] = [
	{
		displayName: 'Operation',
		name: 'operation',
		type: 'options',
		noDataExpression: true,
		displayOptions: { show: { resource: ['campaign'] } },
		options: [
			{
				name: 'Add Contact',
				value: 'addContact',
				description: 'Add a person to a running open campaign so its voice agent calls them',
				action: 'Add a contact to a campaign',
			},
		],
		default: 'addContact',
	},
];

const addContact = { show: { resource: ['campaign'], operation: ['addContact'] } };

export const campaignFields: INodeProperties[] = [
	{
		displayName: 'Campaign Name or ID',
		name: 'campaignId',
		type: 'options',
		typeOptions: { loadOptionsMethod: 'getOpenCampaigns' },
		required: true,
		default: '',
		description:
			'An open campaign (started as Dynamic with source API / n8n, or with open: true in the API). If the list is empty, paste the campaign ID shown on the campaign. Choose from the list, or specify an ID using an <a href="https://docs.n8n.io/code/expressions/">expression</a>.',
		displayOptions: addContact,
	},
	{
		displayName: 'Phone',
		name: 'phone',
		type: 'string',
		required: true,
		default: '',
		placeholder: '+14155550100',
		description: 'E.164, or a local number with Country Code',
		displayOptions: addContact,
	},
	{
		displayName: 'Additional Fields',
		name: 'additionalFields',
		type: 'collection',
		placeholder: 'Add Field',
		default: {},
		displayOptions: addContact,
		options: [
			{
				displayName: 'Country Code',
				name: 'countryCode',
				type: 'string',
				default: '',
				description: 'Only for a local phone, e.g. 91 or 1',
			},
			{ displayName: 'Name', name: 'name', type: 'string', default: '' },
			{
				displayName: 'Variables',
				name: 'variables',
				type: 'fixedCollection',
				typeOptions: { multipleValues: true },
				placeholder: 'Add Variable',
				default: {},
				description: 'Values the agent can use, e.g. company = Acme. Names: letters, digits and _.',
				options: [
					{
						name: 'field',
						displayName: 'Variable',
						values: [
							{ displayName: 'Key', name: 'key', type: 'string', default: '' },
							{ displayName: 'Value', name: 'value', type: 'string', default: '' },
						],
					},
				],
			},
		],
	},
];
