import { render, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router';
import { App } from '../src/App.jsx';
import { api, ApiError } from '../src/api/client.js';

const zombie = {
  id: '1',
  name: 'old-demo-server',
  provider: 'aws',
  type: 'server',
  owner: '',
  monthlyCostInr: 12400,
  status: 'active',
  isZombie: true,
  reasons: [
    { rule: 'UNUSED', message: 'Not used for 45 days' },
    { rule: 'LOW_CPU', message: 'Average CPU is only 2%' },
  ],
  warnings: ['No owner'],
};

const dashboard = {
  resourceCount: 10,
  zombieCount: 1,
  buriedCount: 0,
  monthlyWasteInr: 12400,
  wastePerSecondInr: 0.0048,
  savedInr: 0,
  worstZombies: [zombie],
};

const open = (path) =>
  render(
    <MemoryRouter initialEntries={[path]}>
      <App />
    </MemoryRouter>,
  );

afterEach(() => vi.restoreAllMocks());

describe('dashboard', () => {
  it('shows every reason a resource is a zombie', async () => {
    vi.spyOn(api, 'getDashboard').mockResolvedValue(dashboard);
    open('/');

    expect(await screen.findByText('Not used for 45 days')).toBeInTheDocument();
    expect(screen.getByText('Average CPU is only 2%')).toBeInTheDocument();
    expect(screen.getByText('No owner')).toBeInTheDocument();
  });

  it('asks before burying, then does it', async () => {
    const user = userEvent.setup();
    vi.spyOn(api, 'getDashboard').mockResolvedValue(dashboard);
    const bury = vi.spyOn(api, 'bury').mockResolvedValue({});
    open('/');

    await user.click(await screen.findByRole('button', { name: 'Bury old-demo-server' }));
    const dialog = screen.getByRole('dialog', { name: 'Bury old-demo-server?' });
    expect(dialog).toHaveTextContent('It does not delete the real resource');
    expect(bury).not.toHaveBeenCalled();

    await user.click(within(dialog).getByRole('button', { name: 'Bury' }));
    expect(bury).toHaveBeenCalledWith('1');
    expect(await screen.findByText('Buried old-demo-server')).toBeInTheDocument();
  });

  it('explains a failed load and can try again', async () => {
    const user = userEvent.setup();
    vi.spyOn(api, 'getDashboard')
      .mockRejectedValueOnce(new ApiError('Could not reach the server.'))
      .mockResolvedValue(dashboard);
    open('/');

    expect(await screen.findByRole('alert')).toHaveTextContent('Could not reach the server.');
    await user.click(screen.getByRole('button', { name: 'Try again' }));
    expect(await screen.findByText('old-demo-server')).toBeInTheDocument();
  });

  it('offers sample data when there is nothing yet', async () => {
    vi.spyOn(api, 'getDashboard').mockResolvedValue({
      ...dashboard,
      resourceCount: 0,
      zombieCount: 0,
      worstZombies: [],
    });
    open('/');
    expect(
      await screen.findByRole('button', { name: 'Try it with sample data' }),
    ).toBeInTheDocument();
  });
});

describe('resources', () => {
  it('shows server errors next to the right field', async () => {
    const user = userEvent.setup();
    vi.spyOn(api, 'listResources').mockResolvedValue([]);
    vi.spyOn(api, 'createResource').mockRejectedValue(
      new ApiError('Please fix the fields below', [{ field: 'name', message: 'Name is required' }]),
    );
    open('/resources');

    await user.click(screen.getByRole('button', { name: 'Add resource' }));
    const dialog = screen.getByRole('dialog');
    await user.click(within(dialog).getByRole('button', { name: 'Add resource' }));

    await waitFor(() =>
      expect(within(dialog).getByLabelText(/^Name/)).toHaveAccessibleDescription(
        'Name is required',
      ),
    );
  });

  it('sends the chosen filters to the API', async () => {
    const user = userEvent.setup();
    const list = vi.spyOn(api, 'listResources').mockResolvedValue([zombie]);
    open('/resources?zombie=true');

    await user.selectOptions(screen.getByLabelText('Type'), 'server');
    await waitFor(() => expect(list).toHaveBeenLastCalledWith({ zombie: 'true', type: 'server' }));
  });
});
